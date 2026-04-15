const prisma = require("../config/db");

// Create Supplier
exports.create = async (req, res) => {
  try {
    const { name, company, phone, email, address } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Supplier name is required" });
    }

    const supplier = await prisma.supplier.create({
      data: { name, company, phone, email, address },
    });

    res.status(201).json({
      message: "Supplier created successfully",
      data: supplier,
    });
  } catch (error) {
    console.error("Create supplier error:", error);
    res.status(500).json({
      message: "Error creating supplier",
      error: error.message,
    });
  }
};

// Update Supplier
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, company, phone, email, address } = req.body;

    const supplier = await prisma.supplier.update({
      where: { id },
      data: { name, company, phone, email, address },
    });

    res.status(200).json({
      message: "Supplier updated successfully",
      data: supplier,
    });
  } catch (error) {
    console.error("Update supplier error:", error);
    res.status(500).json({
      message: "Error updating supplier",
      error: error.message,
    });
  }
};

// Get All Suppliers (with pagination and search)
exports.getAll = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { company: { contains: search, mode: "insensitive" } },
            { phone: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        }
      : {};

    const [suppliers, total] = await Promise.all([
      prisma.supplier.findMany({
        where,
        skip,
        take,
        include: {
          _count: {
            select: {
              purchaseInvoices: true,
              returnInvoices: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.supplier.count({ where }),
    ]);

    res.status(200).json({
      data: suppliers,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get all suppliers error:", error);
    res.status(500).json({
      message: "Error fetching suppliers",
      error: error.message,
    });
  }
};

// Get Single Supplier by ID
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;

    const supplier = await prisma.supplier.findUnique({
      where: { id },
      include: {
        purchaseInvoices: {
          include: {
            invoiceItems: {
              include: {
                product: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
        returnInvoices: {
          include: {
            invoiceItems: {
              include: {
                product: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
        _count: {
          select: {
            purchaseInvoices: true,
            returnInvoices: true,
          },
        },
      },
    });

    if (!supplier) {
      return res.status(404).json({ message: "Supplier not found" });
    }

    res.status(200).json({ data: supplier });
  } catch (error) {
    console.error("Get supplier error:", error);
    res.status(500).json({
      message: "Error fetching supplier",
      error: error.message,
    });
  }
};
