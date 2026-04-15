const prisma = require("../config/db");

// Create Return Invoice (decrease stock)
exports.create = async (req, res) => {
  try {
    const { supplierId, items, reason } = req.body;
    // items: [{ productId, quantity, unitCost }]
    const userId = req.user.id;

    // Validate
    if (!supplierId) {
      return res.status(400).json({ message: "Supplier ID is required" });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Items are required" });
    }

    // Calculate total and verify stock
    let totalAmount = 0;
    const returnDetails = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        return res.status(404).json({
          message: `Product with ID ${item.productId} not found`,
        });
      }

      if (!item.unitCost || item.unitCost <= 0) {
        return res.status(400).json({
          message: `Valid unit cost required for product: ${product.name}`,
        });
      }

      if (!item.quantity || item.quantity <= 0) {
        return res.status(400).json({
          message: `Valid quantity required for product: ${product.name}`,
        });
      }

      // Check if enough stock to return
      if (product.stockQuantity < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock to return for product: ${product.name}. Available: ${product.stockQuantity}`,
        });
      }

      const itemTotal = parseFloat(item.unitCost) * item.quantity;
      totalAmount += itemTotal;

      returnDetails.push({
        productId: product.id,
        quantity: item.quantity,
        unitCost: item.unitCost,
        totalCost: itemTotal,
      });
    }

    // Create return invoice and decrease stock
    const invoice = await prisma.$transaction(async (tx) => {
      // Verify supplier exists
      const supplier = await tx.supplier.findUnique({
        where: { id: supplierId },
      });

      if (!supplier) {
        throw new Error("Supplier not found");
      }

      // Generate unique invoiceNumber and barcode
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000)
        .toString()
        .padStart(4, "0");
      const invoiceNumber = `RET-${timestamp}-${random}`;
      const barcode = `BAR-${timestamp}-${random}`;

      // Create return invoice
      const newInvoice = await tx.returnInvoice.create({
        data: {
          userId,
          supplierId,
          totalAmount,
          status: "SUCCESS",
          reason,
          invoiceNumber,
          barcode,
          invoiceItems: {
            create: returnDetails.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitCost: item.unitCost,
              totalCost: item.totalCost,
            })),
          },
        },
        include: {
          invoiceItems: {
            include: {
              product: true,
            },
          },
          supplier: true,
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
      });

      // Decrease stock for each product
      for (const item of returnDetails) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stockQuantity: {
              decrement: item.quantity,
            },
          },
        });
      }

      return newInvoice;
    });

    res.status(201).json({
      message: "Return invoice created successfully and stock decreased",
      data: invoice,
    });
  } catch (error) {
    console.error("Create return invoice error:", error);
    res.status(500).json({
      message: "Error creating return invoice",
      error: error.message,
    });
  }
};

// Update Return Invoice Status (SUCCESS to DELETED = increase stock)
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (status !== "DELETED") {
      return res.status(400).json({
        message: "Only status change to DELETED is allowed",
      });
    }

    const existingInvoice = await prisma.returnInvoice.findUnique({
      where: { id },
      include: {
        invoiceItems: true,
      },
    });

    if (!existingInvoice) {
      return res.status(404).json({ message: "Return invoice not found" });
    }

    if (existingInvoice.status === "DELETED") {
      return res.status(400).json({
        message: "Return invoice is already deleted",
      });
    }

    // Update status and increase stock
    const updatedInvoice = await prisma.$transaction(async (tx) => {
      // Update invoice status
      const invoice = await tx.returnInvoice.update({
        where: { id },
        data: { status: "DELETED" },
        include: {
          invoiceItems: {
            include: {
              product: true,
            },
          },
          supplier: true,
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
      });

      // Increase stock for each item (reverse the return)
      for (const item of existingInvoice.invoiceItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stockQuantity: {
              increment: item.quantity,
            },
          },
        });
      }

      return invoice;
    });

    res.status(200).json({
      message: "Return invoice deleted and stock increased successfully",
      data: updatedInvoice,
    });
  } catch (error) {
    console.error("Update return invoice error:", error);
    res.status(500).json({
      message: "Error updating return invoice",
      error: error.message,
    });
  }
};

// Get All Return Invoices (with pagination and search)
exports.getAll = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      status,
      supplierId,
      startDate,
      endDate,
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const where = {
      AND: [
        search
          ? {
              OR: [
                { invoiceNumber: { contains: search } },
                { barcode: { contains: search } },
                {
                  supplier: {
                    OR: [
                      { name: { contains: search } },
                      { company: { contains: search } },
                    ],
                  },
                },
              ],
            }
          : {},
        status ? { status } : {},
        supplierId ? { supplierId } : {},
        startDate || endDate
          ? {
              createdAt: {
                ...(startDate && { gte: new Date(startDate) }),
                ...(endDate && { lte: new Date(endDate) }),
              },
            }
          : {},
      ],
    };

    const [invoices, total] = await Promise.all([
      prisma.returnInvoice.findMany({
        where,
        skip,
        take,
        include: {
          invoiceItems: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  barcode: true,
                  proudctImg: true,
                },
              },
            },
          },
          supplier: true,
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.returnInvoice.count({ where }),
    ]);

    res.status(200).json({
      data: invoices,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get all return invoices error:", error);
    res.status(500).json({
      message: "Error fetching return invoices",
      error: error.message,
    });
  }
};

// Get Single Return Invoice by ID
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await prisma.returnInvoice.findUnique({
      where: { id },
      include: {
        invoiceItems: {
          include: {
            product: true,
          },
        },
        supplier: true,
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!invoice) {
      return res.status(404).json({ message: "Return invoice not found" });
    }

    res.status(200).json({ data: invoice });
  } catch (error) {
    console.error("Get return invoice error:", error);
    res.status(500).json({
      message: "Error fetching return invoice",
      error: error.message,
    });
  }
};
