const prisma = require("../config/db");

// Create Sale Invoice (reduce stock) - with customer create/select
exports.create = async (req, res) => {
  try {
    const { customerId, customer, items } = req.body;
    // customerId: existing customer ID (optional)
    // customer: { name, phone, age } for new customer (optional)
    // items: [{ productId, quantity }]

    const cashierId = req.user.id;

    // Validate items
    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Items are required" });
    }

    // Validate customer logic
    if (customerId && customer) {
      return res.status(400).json({
        message:
          "Provide either customerId (existing) OR customer data (new), not both",
      });
    }

    // Check stock availability and calculate total
    let totalAmount = 0;
    const productDetails = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { discount: true },
      });

      if (!product) {
        return res.status(404).json({
          message: `Product with ID ${item.productId} not found`,
        });
      }

      if (product.stockQuantity < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for product: ${product.name}. Available: ${product.stockQuantity}`,
        });
      }

      // Calculate price with discount
      let unitPrice = parseFloat(product.price);

      if (product.discount && product.discount.status === "ACTIVE") {
        const now = new Date();
        const isValid =
          (!product.discount.startDate || now >= product.discount.startDate) &&
          (!product.discount.endDate || now <= product.discount.endDate);

        if (isValid) {
          if (product.discount.type === "PERCENTAGE") {
            unitPrice =
              unitPrice * (1 - parseFloat(product.discount.value) / 100);
          } else {
            unitPrice = unitPrice - parseFloat(product.discount.value);
          }
        }
      }

      const itemTotal = unitPrice * item.quantity;
      totalAmount += itemTotal;

      productDetails.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice,
        totalPrice: itemTotal,
        currentStock: product.stockQuantity,
      });
    }

    // Create invoice with items, reduce stock, and handle customer
    const invoice = await prisma.$transaction(async (tx) => {
      let finalCustomerId = null;

      // If new customer data provided, create customer first
      if (customer && (customer.name || customer.phone || customer.age)) {
        const newCustomer = await tx.customer.create({
          data: {
            name: customer.name || null,
            phone: customer.phone || null,
            age: customer.age ? String(customer.age) : null,
          },
        });
        finalCustomerId = newCustomer.id;
      }

      // If customerId provided, verify it exists (and it's a valid string UUID)
      if (customerId && typeof customerId === "string") {
        const existingCustomer = await tx.customer.findUnique({
          where: { id: customerId },
        });

        if (!existingCustomer) {
          throw new Error(`Customer with ID ${customerId} not found`);
        }
        finalCustomerId = customerId;
      }

      // Generate unique invoiceNumber and barcode
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000)
        .toString()
        .padStart(4, "0");
      const invoiceNumber = `INV-${timestamp}-${random}`;
      const barcode = `BAR-${timestamp}-${random}`;

      // Create invoice
      const newInvoice = await tx.saleInvoice.create({
        data: {
          cashierId,
          customerId: finalCustomerId,
          totalAmount,
          status: "PAID",
          invoiceNumber,
          barcode,
          invoiceItems: {
            create: productDetails.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              totalPrice: item.totalPrice,
            })),
          },
        },
        include: {
          invoiceItems: {
            include: {
              product: true,
            },
          },
          customer: true,
          cashier: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
      });

      // Reduce stock for each product
      for (const item of productDetails) {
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
      message: "Sale invoice created successfully",
      data: invoice,
    });
  } catch (error) {
    console.error("Create invoice error:", error);
    res.status(500).json({
      message: "Error creating sale invoice",
      error: error.message,
    });
  }
};

// Update Sale Invoice (change status to DELETED and restore stock)
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Only allow status update to DELETED
    if (status !== "DELETED") {
      return res.status(400).json({
        message: "Only status change to DELETED is allowed",
      });
    }

    const existingInvoice = await prisma.saleInvoice.findUnique({
      where: { id },
      include: {
        invoiceItems: true,
      },
    });

    if (!existingInvoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    if (existingInvoice.status === "DELETED") {
      return res.status(400).json({
        message: "Invoice is already deleted",
      });
    }

    // Update invoice and restore stock
    const updatedInvoice = await prisma.$transaction(async (tx) => {
      // Update invoice status
      const invoice = await tx.saleInvoice.update({
        where: { id },
        data: { status: "DELETED" },
        include: {
          invoiceItems: {
            include: {
              product: true,
            },
          },
          customer: true,
          cashier: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
      });

      // Restore stock for each item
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
      message: "Invoice deleted and stock restored successfully",
      data: updatedInvoice,
    });
  } catch (error) {
    console.error("Update invoice error:", error);
    res.status(500).json({
      message: "Error updating sale invoice",
      error: error.message,
    });
  }
};

// Get All Invoices (with pagination and search)
exports.getAll = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      status,
      startDate,
      endDate,
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Build where clause
    const where = {
      AND: [
        search
          ? {
              OR: [
                { invoiceNumber: { contains: search, mode: "insensitive" } },
                { barcode: { contains: search, mode: "insensitive" } },
                {
                  customer: {
                    OR: [
                      { name: { contains: search, mode: "insensitive" } },
                      { phone: { contains: search, mode: "insensitive" } },
                    ],
                  },
                },
              ],
            }
          : {},
        status ? { status } : {},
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
      prisma.saleInvoice.findMany({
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
          customer: true,
          cashier: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.saleInvoice.count({ where }),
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
    console.error("Get all invoices error:", error);
    res.status(500).json({
      message: "Error fetching invoices",
      error: error.message,
    });
  }
};

// Get Single Invoice by ID
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await prisma.saleInvoice.findUnique({
      where: { id },
      include: {
        invoiceItems: {
          include: {
            product: true,
          },
        },
        customer: true,
        cashier: {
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
      return res.status(404).json({ message: "Invoice not found" });
    }

    res.status(200).json({ data: invoice });
  } catch (error) {
    console.error("Get invoice error:", error);
    res.status(500).json({
      message: "Error fetching invoice",
      error: error.message,
    });
  }
};
