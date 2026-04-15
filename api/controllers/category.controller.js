const prisma = require("../config/db");

const categoryController = {
  // Get all with pagination and search
  getAll: async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const search = req.query.search || "";

      // Build where clause
      const where = {};

      // Search by name only
      if (search) {
        where.name = { contains: search }; // MySQL is case-insensitive by default
      }

      const [categories, total] = await Promise.all([
        prisma.category.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
        }),
        prisma.category.count({ where }),
      ]);

      res.status(200).json({
        data: categories,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        filters: {
          search: search || null,
        },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Get by ID
  getById: async (req, res) => {
    try {
      const { id } = req.params;

      const category = await prisma.category.findUnique({
        where: { id },
      });

      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }

      res.status(200).json(category);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Create (ADMIN)
  create: async (req, res) => {
    try {
      const { name, catImg } = req.body;

      // Validate required fields
      if (!name || name.trim() === "") {
        return res.status(400).json({ error: "Name is required" });
      }

      // Check if category with same name already exists
      const existingCategory = await prisma.category.findFirst({
        where: {
          name: {
            equals: name.trim(), // MySQL collation handles case-insensitivity
          },
        },
      });

      if (existingCategory) {
        return res.status(409).json({
          error: "Category with this name already exists",
          existingCategory: {
            id: existingCategory.id,
            name: existingCategory.name,
          },
        });
      }

      // Create the category
      const category = await prisma.category.create({
        data: {
          name: name.trim(),
          catImg: catImg || null,
        },
      });

      res.status(201).json({
        message: "Category created successfully",
        category,
      });
    } catch (error) {
      // Handle Prisma unique constraint error (backup check)
      if (error.code === "P2002") {
        return res.status(409).json({
          error: "Category with this name already exists",
        });
      }
      res.status(500).json({ error: error.message });
    }
  },

  // Update (ADMIN)
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { name, catImg } = req.body;

      // Validate if at least one field is provided
      if (!name && !catImg) {
        return res.status(400).json({
          error: "At least one field (name or catImg) is required to update",
        });
      }

      // If name is being updated, check for duplicates
      if (name) {
        const trimmedName = name.trim();

        if (trimmedName === "") {
          return res.status(400).json({ error: "Name cannot be empty" });
        }

        // Check if another category with same name exists (excluding current category)
        const existingCategory = await prisma.category.findFirst({
          where: {
            name: {
              equals: trimmedName, // MySQL collation handles case-insensitivity
            },
            NOT: {
              id: id,
            },
          },
        });

        if (existingCategory) {
          return res.status(409).json({
            error: "Category with this name already exists",
            existingCategory: {
              id: existingCategory.id,
              name: existingCategory.name,
            },
          });
        }
      }

      // Build update data object
      const updateData = {};
      if (name) updateData.name = name.trim();
      if (catImg !== undefined) updateData.catImg = catImg || null;

      const category = await prisma.category.update({
        where: { id },
        data: updateData,
      });

      res.status(200).json({
        message: "Category updated successfully",
        category,
      });
    } catch (error) {
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Category not found" });
      }
      if (error.code === "P2002") {
        return res.status(409).json({
          error: "Category with this name already exists",
        });
      }
      res.status(500).json({ error: error.message });
    }
  },

  // Delete (ADMIN)
  delete: async (req, res) => {
    try {
      const { id } = req.params;

      // Check if category has products before deleting
      const category = await prisma.category.findUnique({
        where: { id },
        include: {
          _count: {
            select: { products: true },
          },
        },
      });

      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }

      if (category._count.products > 0) {
        return res.status(409).json({
          error: "Cannot delete category with existing products",
          productsCount: category._count.products,
          suggestion: "Please remove or reassign all products first",
        });
      }

      await prisma.category.delete({
        where: { id },
      });

      res.status(200).json({
        message: "Category deleted successfully",
        deletedCategory: {
          id: category.id,
          name: category.name,
        },
      });
    } catch (error) {
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Category not found" });
      }
      // Handle foreign key constraint error
      if (error.code === "P2003") {
        return res.status(409).json({
          error: "Cannot delete category with existing products",
        });
      }
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = categoryController;
