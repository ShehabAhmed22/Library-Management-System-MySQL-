const prisma = require("../config/db");

// Create Customer
exports.create = async (req, res) => {
  try {
    const { name, phone, age } = req.body;

    const customer = await prisma.customer.create({
      data: { name, phone, age },
    });

    res.status(201).json({
      message: "Customer created successfully",
      data: customer,
    });
  } catch (error) {
    console.error("Create customer error:", error);
    res.status(500).json({
      message: "Error creating customer",
      error: error.message,
    });
  }
};

// Update Customer
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, age } = req.body;

    const customer = await prisma.customer.update({
      where: { id },
      data: { name, phone, age },
    });

    res.status(200).json({
      message: "Customer updated successfully",
      data: customer,
    });
  } catch (error) {
    console.error("Update customer error:", error);
    res.status(500).json({
      message: "Error updating customer",
      error: error.message,
    });
  }
};

// Get All Customers (with pagination and search)
exports.getAll = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { phone: { contains: search, mode: "insensitive" } },
          ],
        }
      : {};

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        skip,
        take,
        include: {
          _count: {
            select: { saleInvoices: true },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.customer.count({ where }),
    ]);

    res.status(200).json({
      data: customers,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get all customers error:", error);
    res.status(500).json({
      message: "Error fetching customers",
      error: error.message,
    });
  }
};

// Get Single Customer by ID
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        saleInvoices: {
          include: {
            invoiceItems: {
              include: {
                product: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.status(200).json({ data: customer });
  } catch (error) {
    console.error("Get customer error:", error);
    res.status(500).json({
      message: "Error fetching customer",
      error: error.message,
    });
  }
};
