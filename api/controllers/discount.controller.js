const prisma = require("../config/db");
const syncDiscountStatuses = require("../middlewares/discount-status.middleware");

const discountController = {
  // Create discount for a product
  create: async (req, res) => {
    try {
      const { productId, type, value, startDate, endDate, description } =
        req.body;

      // Validation
      if (!productId || !type || value === undefined) {
        return res.status(400).json({
          error: "productId, type, and value are required",
        });
      }

      // Check if type is valid
      if (!["PERCENTAGE", "AMOUNT"].includes(type)) {
        return res.status(400).json({
          error: "type must be either PERCENTAGE or AMOUNT",
        });
      }

      // Validate value
      if (value < 0) {
        return res.status(400).json({
          error: "value must be positive",
        });
      }

      if (type === "PERCENTAGE" && value > 100) {
        return res.status(400).json({
          error: "Percentage value cannot exceed 100",
        });
      }

      // Check if product exists
      const product = await prisma.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      // Check if product already has a discount
      const existingDiscount = await prisma.discount.findUnique({
        where: { productId },
      });

      if (existingDiscount) {
        return res.status(409).json({
          error: "Product already has a discount. Update or delete it first.",
        });
      }

      // Validate dates
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);

        if (start >= end) {
          return res.status(400).json({
            error: "endDate must be after startDate",
          });
        }
      }

      // Determine initial status
      let status = "ACTIVE";
      const now = new Date();

      if (startDate && new Date(startDate) > now) {
        status = "INACTIVE"; // Not started yet
      }

      if (endDate && new Date(endDate) < now) {
        status = "EXPIRED"; // Already expired
      }

      // Create discount
      const discount = await prisma.discount.create({
        data: {
          productId,
          type,
          value,
          status,
          startDate: startDate ? new Date(startDate) : null,
          endDate: endDate ? new Date(endDate) : null,
          description,
        },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              price: true,
            },
          },
        },
      });

      // Calculate final price
      let finalPrice = product.price;
      if (status === "ACTIVE") {
        if (type === "PERCENTAGE") {
          finalPrice = product.price * (1 - value / 100);
        } else {
          finalPrice = product.price - value;
        }
      }

      res.status(201).json({
        message: "Discount created successfully",
        data: {
          ...discount,
          originalPrice: product.price,
          finalPrice: Math.max(0, finalPrice),
        },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Get all discounts with filters
  getAll: async (req, res) => {
    try {
      await syncDiscountStatuses(); // ✅ sync before reading

      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const status = req.query.status; // ACTIVE, EXPIRED, INACTIVE
      const type = req.query.type; // PERCENTAGE, AMOUNT

      const where = {};

      if (status) {
        where.status = status;
      }

      if (type) {
        where.type = type;
      }

      const [discounts, total] = await Promise.all([
        prisma.discount.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                proudctImg: true,
                category: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        }),
        prisma.discount.count({ where }),
      ]);

      // Calculate final prices
      const discountsWithPrices = discounts.map((discount) => {
        let finalPrice = discount.product.price;

        if (discount.status === "ACTIVE") {
          if (discount.type === "PERCENTAGE") {
            finalPrice = discount.product.price * (1 - discount.value / 100);
          } else {
            finalPrice = discount.product.price - discount.value;
          }
        }

        return {
          ...discount,
          originalPrice: discount.product.price,
          finalPrice: Math.max(0, finalPrice),
          savedAmount:
            discount.status === "ACTIVE"
              ? discount.product.price - Math.max(0, finalPrice)
              : 0,
        };
      });

      res.status(200).json({
        data: discountsWithPrices,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        filters: {
          status: status || null,
          type: type || null,
        },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Get discount by ID
  getById: async (req, res) => {
    try {
      await syncDiscountStatuses(); // ✅ sync before reading

      const { id } = req.params;

      const discount = await prisma.discount.findUnique({
        where: { id },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              price: true,
              proudctImg: true,
              description: true,
              category: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      });

      if (!discount) {
        return res.status(404).json({ error: "Discount not found" });
      }

      // Calculate final price
      let finalPrice = discount.product.price;

      if (discount.status === "ACTIVE") {
        if (discount.type === "PERCENTAGE") {
          finalPrice = discount.product.price * (1 - discount.value / 100);
        } else {
          finalPrice = discount.product.price - discount.value;
        }
      }

      res.json({
        ...discount,
        originalPrice: discount.product.price,
        finalPrice: Math.max(0, finalPrice),
        savedAmount:
          discount.status === "ACTIVE"
            ? discount.product.price - Math.max(0, finalPrice)
            : 0,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Get discount by product ID
  getByProductId: async (req, res) => {
    try {
      await syncDiscountStatuses(); // ✅ sync before reading

      const { productId } = req.params;

      const discount = await prisma.discount.findUnique({
        where: { productId },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              price: true,
              proudctImg: true,
            },
          },
        },
      });

      if (!discount) {
        return res
          .status(404)
          .json({ error: "No discount found for this product" });
      }

      // Calculate final price
      let finalPrice = discount.product.price;

      if (discount.status === "ACTIVE") {
        if (discount.type === "PERCENTAGE") {
          finalPrice = discount.product.price * (1 - discount.value / 100);
        } else {
          finalPrice = discount.product.price - discount.value;
        }
      }

      res.json({
        ...discount,
        originalPrice: discount.product.price,
        finalPrice: Math.max(0, finalPrice),
        savedAmount:
          discount.status === "ACTIVE"
            ? discount.product.price - Math.max(0, finalPrice)
            : 0,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Update discount
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { type, value, startDate, endDate, description, status } = req.body;

      const existingDiscount = await prisma.discount.findUnique({
        where: { id },
        include: {
          product: true,
        },
      });

      if (!existingDiscount) {
        return res.status(404).json({ error: "Discount not found" });
      }

      // Validate type if provided
      if (type && !["PERCENTAGE", "AMOUNT"].includes(type)) {
        return res.status(400).json({
          error: "type must be either PERCENTAGE or AMOUNT",
        });
      }

      // Validate value if provided
      if (value !== undefined && value < 0) {
        return res.status(400).json({
          error: "value must be positive",
        });
      }

      if (type === "PERCENTAGE" && value > 100) {
        return res.status(400).json({
          error: "Percentage value cannot exceed 100",
        });
      }

      // Validate dates if provided
      const newStartDate = startDate
        ? new Date(startDate)
        : existingDiscount.startDate;
      const newEndDate = endDate ? new Date(endDate) : existingDiscount.endDate;

      if (newStartDate && newEndDate && newStartDate >= newEndDate) {
        return res.status(400).json({
          error: "endDate must be after startDate",
        });
      }

      // Build update data
      const updateData = {};
      if (type !== undefined) updateData.type = type;
      if (value !== undefined) updateData.value = value;
      if (startDate !== undefined) updateData.startDate = new Date(startDate);
      if (endDate !== undefined) updateData.endDate = new Date(endDate);
      if (description !== undefined) updateData.description = description;
      if (status !== undefined) updateData.status = status;

      const discount = await prisma.discount.update({
        where: { id },
        data: updateData,
        include: {
          product: {
            select: {
              id: true,
              name: true,
              price: true,
            },
          },
        },
      });

      // Calculate final price
      let finalPrice = existingDiscount.product.price;

      if (discount.status === "ACTIVE") {
        if (discount.type === "PERCENTAGE") {
          finalPrice =
            existingDiscount.product.price * (1 - discount.value / 100);
        } else {
          finalPrice = existingDiscount.product.price - discount.value;
        }
      }

      res.status(200).json({
        message: "Discount updated successfully",
        data: {
          ...discount,
          originalPrice: existingDiscount.product.price,
          finalPrice: Math.max(0, finalPrice),
        },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Delete discount
  delete: async (req, res) => {
    try {
      const { id } = req.params;

      await prisma.discount.delete({
        where: { id },
      });

      res.status(200).json({ message: "Discount deleted successfully" });
    } catch (error) {
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Discount not found" });
      }
      res.status(500).json({ error: error.message });
    }
  },

  // Check and update expired discounts (cron job function)
  updateExpiredDiscounts: async (req, res) => {
    try {
      const now = new Date();

      // Update discounts that have expired
      const expiredResult = await prisma.discount.updateMany({
        where: {
          status: "ACTIVE",
          endDate: {
            lt: now,
          },
        },
        data: {
          status: "EXPIRED",
        },
      });

      // Update discounts that should become active
      const activatedResult = await prisma.discount.updateMany({
        where: {
          status: "INACTIVE",
          startDate: {
            lte: now,
          },
          OR: [
            { endDate: null },
            {
              endDate: {
                gt: now,
              },
            },
          ],
        },
        data: {
          status: "ACTIVE",
        },
      });

      res.status(200).json({
        message: "Discount statuses updated successfully",
        expired: expiredResult.count,
        activated: activatedResult.count,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Get active discounts only
  getActiveDiscounts: async (req, res) => {
    try {
      await syncDiscountStatuses(); // ✅ sync before reading

      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      const [discounts, total] = await Promise.all([
        prisma.discount.findMany({
          where: { status: "ACTIVE" },
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                proudctImg: true,
                category: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        }),
        prisma.discount.count({ where: { status: "ACTIVE" } }),
      ]);

      // Calculate final prices
      const discountsWithPrices = discounts.map((discount) => {
        let finalPrice = discount.product.price;

        if (discount.type === "PERCENTAGE") {
          finalPrice = discount.product.price * (1 - discount.value / 100);
        } else {
          finalPrice = discount.product.price - discount.value;
        }

        return {
          ...discount,
          originalPrice: discount.product.price,
          finalPrice: Math.max(0, finalPrice),
          savedAmount: discount.product.price - Math.max(0, finalPrice),
          discountPercentage:
            discount.type === "PERCENTAGE"
              ? discount.value
              : ((discount.product.price - Math.max(0, finalPrice)) /
                  discount.product.price) *
                100,
        };
      });

      res.status(200).json({
        data: discountsWithPrices,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = discountController;
