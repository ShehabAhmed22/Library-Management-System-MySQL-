const prisma = require("../config/db");

const productController = {
  // ✅ Get all with LOW STOCK CHECK
  getAll: async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const search = req.query.search || "";
      const categoryId = req.query.categoryId || "";
      const userId = req.user?.id;

      const where = {};

      if (search) {
        where.OR = [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ];
      }

      if (categoryId) where.categoryId = categoryId;

      const [products, total] = await Promise.all([
        prisma.product.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
          include: {
            category: {
              select: {
                id: true,
                name: true,
                catImg: true,
              },
            },
            discount: true,
            _count: {
              select: {
                favorites: true,
              },
            },
            ...(userId && {
              favorites: {
                where: {
                  userId: userId,
                },
                select: {
                  id: true,
                },
              },
            }),
          },
        }),
        prisma.product.count({ where }),
      ]);

      const productsWithLikes = products.map((product) => {
        const { favorites, discount, ...productData } = product;

        let finalPrice = product.price;
        let discountInfo = null;

        if (discount && discount.status === "ACTIVE") {
          discountInfo = discount;

          if (discount.type === "PERCENTAGE") {
            finalPrice = product.price * (1 - discount.value / 100);
          } else {
            finalPrice = product.price - discount.value;
          }
          finalPrice = Math.max(0, finalPrice);
        }

        return {
          ...productData,
          isLiked: userId ? favorites?.length > 0 : false,
          discount: discountInfo,
          originalPrice: product.price,
          finalPrice: finalPrice,
          hasDiscount: discountInfo !== null,
        };
      });

      res.status(200).json({
        data: productsWithLikes,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        filters: {
          search: search || null,
          categoryId: categoryId || null,
        },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ✅ Get by ID with LOW STOCK CHECK
  getById: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      const product = await prisma.product.findUnique({
        where: { id },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              catImg: true,
            },
          },
          discount: true,
          _count: {
            select: {
              favorites: true,
            },
          },
          ...(userId && {
            favorites: {
              where: {
                userId: userId,
              },
              select: {
                id: true,
              },
            },
          }),
        },
      });

      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      const { favorites, discount, ...productData } = product;
      const isLiked = userId && favorites?.length > 0;

      let finalPrice = product.price;
      let discountInfo = null;

      if (discount && discount.status === "ACTIVE") {
        discountInfo = discount;

        if (discount.type === "PERCENTAGE") {
          finalPrice = product.price * (1 - discount.value / 100);
        } else {
          finalPrice = product.price - discount.value;
        }
        finalPrice = Math.max(0, finalPrice);
      }

      res.json({
        ...productData,
        isLiked: isLiked,
        discount: discountInfo,
        originalPrice: product.price,
        finalPrice: finalPrice,
        hasDiscount: discountInfo !== null,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ✅ Get by category with LOW STOCK CHECK
  getByCategory: async (req, res) => {
    try {
      const { categoryId } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const search = req.query.search || "";
      const userId = req.user?.id;

      const where = { categoryId };

      if (search) {
        where.OR = [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ];
      }

      const [products, total] = await Promise.all([
        prisma.product.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
          include: {
            category: {
              select: {
                id: true,
                name: true,
                catImg: true,
              },
            },
            discount: true,
            _count: {
              select: {
                favorites: true,
              },
            },
            ...(userId && {
              favorites: {
                where: {
                  userId: userId,
                },
                select: {
                  id: true,
                },
              },
            }),
          },
        }),
        prisma.product.count({ where }),
      ]);

      const productsWithLikes = products.map((product) => {
        const { favorites, discount, ...productData } = product;

        let finalPrice = product.price;
        let discountInfo = null;

        if (discount && discount.status === "ACTIVE") {
          discountInfo = discount;

          if (discount.type === "PERCENTAGE") {
            finalPrice = product.price * (1 - discount.value / 100);
          } else {
            finalPrice = product.price - discount.value;
          }
          finalPrice = Math.max(0, finalPrice);
        }

        return {
          ...productData,
          isLiked: userId ? favorites?.length > 0 : false,
          discount: discountInfo,
          originalPrice: product.price,
          finalPrice: finalPrice,
          hasDiscount: discountInfo !== null,
        };
      });

      res.status(200).json({
        data: productsWithLikes,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        filters: {
          categoryId,
          search: search || null,
        },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ✅ Create with BARCODE REQUIRED
  create: async (req, res) => {
    try {
      const {
        name,
        description,
        price,
        proudctImg,
        stockQuantity,
        barcode,
        categoryId,
        category,
      } = req.body;

      if (!name || !price || !barcode) {
        return res.status(400).json({
          error: "Name, price, and barcode are required",
        });
      }

      if (!categoryId && !category) {
        return res.status(400).json({
          error: "Either categoryId or category object is required",
        });
      }

      if (categoryId && category) {
        return res.status(400).json({
          error: "Provide either categoryId or category object, not both",
        });
      }

      if (price < 0) {
        return res.status(400).json({
          error: "Price must be positive number",
        });
      }

      if (stockQuantity !== undefined && stockQuantity < 0) {
        return res.status(400).json({
          error: "Stock quantity must be positive number",
        });
      }

      if (category && !category.name) {
        return res.status(400).json({
          error: "Category name is required when creating a new category",
        });
      }

      // Check if barcode already exists
      const existingBarcode = await prisma.product.findUnique({
        where: { barcode },
      });

      if (existingBarcode) {
        return res.status(409).json({
          error: "A product with this barcode already exists",
        });
      }

      let finalCategoryId = categoryId;

      if (categoryId) {
        const existingCategory = await prisma.category.findUnique({
          where: { id: categoryId },
        });

        if (!existingCategory) {
          return res.status(404).json({ error: "Category not found" });
        }
      }

      const result = await prisma.$transaction(async (tx) => {
        let createdCategory = null;

        if (category) {
          createdCategory = await tx.category.create({
            data: {
              name: category.name,
              catImg: category.catImg || null,
            },
          });

          finalCategoryId = createdCategory.id;
        }

        const productData = {
          name,
          description,
          price,
          proudctImg,
          barcode,
          categoryId: finalCategoryId,
        };

        if (stockQuantity !== undefined) {
          productData.stockQuantity = stockQuantity;
        }

        const product = await tx.product.create({
          data: productData,
          include: {
            category: {
              select: {
                id: true,
                name: true,
                catImg: true,
              },
            },
            discount: true,
            _count: {
              select: {
                favorites: true,
              },
            },
          },
        });

        return {
          product,
          categoryCreated: !!createdCategory,
          category: createdCategory,
        };
      });

      res.status(201).json({
        message: result.categoryCreated
          ? "Product and category created successfully"
          : "Product created successfully",
        data: result.product,
        ...(result.categoryCreated && {
          newCategory: result.category,
        }),
      });
    } catch (error) {
      if (error.code === "P2002") {
        const target = error.meta?.target;
        if (target?.includes("barcode")) {
          return res.status(409).json({
            error: "A product with this barcode already exists",
          });
        }
        return res.status(409).json({
          error: "A category with this name already exists",
        });
      }
      res.status(500).json({ error: error.message });
    }
  },

  // ✅ Create BULK
  bulkCreate: async (req, res) => {
    try {
      const { products } = req.body;

      // Validation
      if (!products || !Array.isArray(products) || products.length === 0) {
        return res.status(400).json({
          error: "Products array is required and must not be empty",
        });
      }

      if (products.length > 100) {
        return res.status(400).json({
          error: "Maximum 100 products allowed per bulk insert",
        });
      }

      // Validate each product
      const errors = [];
      const barcodes = new Set();
      const categoryIds = new Set();
      const categoriesToCreate = [];

      products.forEach((product, index) => {
        // Required fields validation
        if (!product.name || !product.price || !product.barcode) {
          errors.push({
            index,
            error: "Name, price, and barcode are required",
            product: product.name || `Product at index ${index}`,
          });
        }

        // Category validation
        if (!product.categoryId && !product.category) {
          errors.push({
            index,
            error: "Either categoryId or category object is required",
            product: product.name || `Product at index ${index}`,
          });
        }

        if (product.categoryId && product.category) {
          errors.push({
            index,
            error: "Provide either categoryId or category object, not both",
            product: product.name || `Product at index ${index}`,
          });
        }

        // Price validation
        if (product.price < 0) {
          errors.push({
            index,
            error: "Price must be a positive number",
            product: product.name || `Product at index ${index}`,
          });
        }

        // Stock validation
        if (product.stockQuantity !== undefined && product.stockQuantity < 0) {
          errors.push({
            index,
            error: "Stock quantity must be a positive number",
            product: product.name || `Product at index ${index}`,
          });
        }

        // Category name validation
        if (product.category && !product.category.name) {
          errors.push({
            index,
            error: "Category name is required when creating a new category",
            product: product.name || `Product at index ${index}`,
          });
        }

        // Duplicate barcode check within the batch
        if (product.barcode) {
          if (barcodes.has(product.barcode)) {
            errors.push({
              index,
              error: `Duplicate barcode in batch: ${product.barcode}`,
              product: product.name || `Product at index ${index}`,
            });
          }
          barcodes.add(product.barcode);
        }

        // Collect categoryIds and categories to create
        if (product.categoryId) {
          categoryIds.add(product.categoryId);
        }
        if (product.category) {
          categoriesToCreate.push({
            index,
            name: product.category.name,
            catImg: product.category.catImg || null,
          });
        }
      });

      if (errors.length > 0) {
        return res.status(400).json({
          error: "Validation failed",
          errors,
        });
      }

      // Check for existing barcodes in database
      const existingBarcodes = await prisma.product.findMany({
        where: {
          barcode: {
            in: Array.from(barcodes),
          },
        },
        select: {
          barcode: true,
        },
      });

      if (existingBarcodes.length > 0) {
        return res.status(409).json({
          error: "Some barcodes already exist in the database",
          existingBarcodes: existingBarcodes.map((p) => p.barcode),
        });
      }

      // Check if all categoryIds exist
      if (categoryIds.size > 0) {
        const existingCategories = await prisma.category.findMany({
          where: {
            id: {
              in: Array.from(categoryIds),
            },
          },
          select: {
            id: true,
          },
        });

        const existingCategoryIds = new Set(
          existingCategories.map((c) => c.id),
        );
        const missingCategoryIds = Array.from(categoryIds).filter(
          (id) => !existingCategoryIds.has(id),
        );

        if (missingCategoryIds.length > 0) {
          return res.status(404).json({
            error: "Some categories not found",
            missingCategoryIds,
          });
        }
      }

      // Execute bulk insert in transaction
      const result = await prisma.$transaction(async (tx) => {
        const categoryMap = new Map();
        const createdCategories = [];

        // Create new categories if needed
        if (categoriesToCreate.length > 0) {
          // Get unique category names
          const uniqueCategories = Array.from(
            new Map(categoriesToCreate.map((cat) => [cat.name, cat])).values(),
          );

          // ✅ FIX: Check which categories already exist BEFORE trying to create
          const existingCategoriesInDb = await tx.category.findMany({
            where: {
              name: {
                in: uniqueCategories.map((cat) => cat.name),
              },
            },
          });

          // Map existing categories by name
          existingCategoriesInDb.forEach((cat) => {
            categoryMap.set(cat.name, cat.id);
          });

          // ✅ FIX: Only create categories that don't already exist
          for (const category of uniqueCategories) {
            if (!categoryMap.has(category.name)) {
              // Category doesn't exist, create it
              const createdCategory = await tx.category.create({
                data: {
                  name: category.name,
                  catImg: category.catImg,
                },
              });
              categoryMap.set(category.name, createdCategory.id);
              createdCategories.push(createdCategory);
            }
            // If category exists, it's already in the map from existingCategoriesInDb
          }
        }

        // Prepare products data
        const productsData = products.map((product) => {
          let finalCategoryId = product.categoryId;

          if (product.category) {
            finalCategoryId = categoryMap.get(product.category.name);
          }

          return {
            name: product.name,
            description: product.description || null,
            price: product.price,
            proudctImg: product.proudctImg || null,
            barcode: product.barcode,
            stockQuantity: product.stockQuantity || 0,
            categoryId: finalCategoryId,
          };
        });

        // Bulk insert products
        const createdProducts = await tx.product.createMany({
          data: productsData,
          skipDuplicates: false,
        });

        // Fetch created products with relations
        const productsWithRelations = await tx.product.findMany({
          where: {
            barcode: {
              in: Array.from(barcodes),
            },
          },
          include: {
            category: {
              select: {
                id: true,
                name: true,
                catImg: true,
              },
            },
            discount: true,
            _count: {
              select: {
                favorites: true,
              },
            },
          },
        });

        return {
          createdCount: createdProducts.count,
          products: productsWithRelations,
          categoriesCreated: createdCategories,
        };
      });

      res.status(201).json({
        message: `Successfully created ${result.createdCount} products`,
        data: result.products,
        summary: {
          totalProducts: result.createdCount,
          categoriesCreated: result.categoriesCreated.length,
          newCategories: result.categoriesCreated,
        },
      });
    } catch (error) {
      console.error("Bulk create error:", error);

      if (error.code === "P2002") {
        return res.status(409).json({
          error: "Duplicate entry detected during bulk insert",
          details: error.meta,
        });
      }

      res.status(500).json({
        error: "Failed to create products in bulk",
        details: error.message,
      });
    }
  },

  // ✅ Update with BARCODE VALIDATION
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const {
        name,
        description,
        stockQuantity,
        price,
        proudctImg,
        barcode,
        categoryId,
      } = req.body;

      const existingProduct = await prisma.product.findUnique({
        where: { id },
        include: {
          category: true,
        },
      });

      if (!existingProduct) {
        return res.status(404).json({ error: "Product not found" });
      }

      if (
        (stockQuantity !== undefined && stockQuantity < 0) ||
        (price !== undefined && price < 0)
      ) {
        return res.status(400).json({
          error: "Stock quantity and price must be positive numbers",
        });
      }

      // Check if barcode is being changed and if it already exists
      if (barcode && barcode !== existingProduct.barcode) {
        const barcodeExists = await prisma.product.findUnique({
          where: { barcode },
        });

        if (barcodeExists) {
          return res.status(409).json({
            error: "A product with this barcode already exists",
          });
        }
      }

      if (categoryId) {
        const category = await prisma.category.findUnique({
          where: { id: categoryId },
        });

        if (!category) {
          return res.status(404).json({ error: "Category not found" });
        }
      }

      const updateData = {};
      if (name !== undefined) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (stockQuantity !== undefined) updateData.stockQuantity = stockQuantity;
      if (price !== undefined) updateData.price = price;
      if (proudctImg !== undefined) updateData.proudctImg = proudctImg;
      if (barcode !== undefined) updateData.barcode = barcode;
      if (categoryId !== undefined) updateData.categoryId = categoryId;

      const product = await prisma.product.update({
        where: { id },
        data: updateData,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              catImg: true,
            },
          },
          discount: true,
          _count: {
            select: {
              favorites: true,
            },
          },
        },
      });

      res.status(200).json({
        message: "Product updated successfully",
        data: product,
      });
    } catch (error) {
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Product not found" });
      }

      if (error.code === "P2002") {
        const target = error.meta?.target;
        if (target?.includes("barcode")) {
          return res.status(409).json({
            error: "A product with this barcode already exists",
          });
        }
        return res.status(409).json({
          error: "A product with this name already exists",
        });
      }

      res.status(500).json({ error: error.message });
    }
  },

  // Delete
  delete: async (req, res) => {
    try {
      const { id } = req.params;

      await prisma.product.delete({
        where: { id },
      });

      res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Product not found" });
      }
      res.status(500).json({ error: error.message });
    }
  },

  // Toggle favourite
  toggleFavourite: async (req, res) => {
    try {
      const userId = req.user.id;
      const { productId } = req.body;

      if (!productId) {
        return res.status(400).json({ error: "productId is required" });
      }

      const product = await prisma.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      const existingFavourite = await prisma.favorite.findUnique({
        where: {
          userId_productId: {
            userId,
            productId,
          },
        },
      });

      if (existingFavourite) {
        await prisma.favorite.delete({
          where: {
            id: existingFavourite.id,
          },
        });

        return res.status(200).json({
          message: "Product removed from favourites",
          isLiked: false,
        });
      } else {
        await prisma.favorite.create({
          data: {
            userId,
            productId,
          },
        });

        return res.status(201).json({
          message: "Product added to favourites",
          isLiked: true,
        });
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Get favourites
  getMyFavourites: async (req, res) => {
    try {
      const userId = req.user.id;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      const [favourites, total] = await Promise.all([
        prisma.favorite.findMany({
          where: { userId },
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
          include: {
            product: {
              include: {
                category: {
                  select: {
                    id: true,
                    name: true,
                    catImg: true,
                  },
                },
                discount: true,
              },
            },
          },
        }),
        prisma.favorite.count({ where: { userId } }),
      ]);

      const data = favourites.map((fav) => {
        const { discount, ...productData } = fav.product;

        let finalPrice = fav.product.price;
        let discountInfo = null;

        if (discount && discount.status === "ACTIVE") {
          discountInfo = discount;

          if (discount.type === "PERCENTAGE") {
            finalPrice = fav.product.price * (1 - discount.value / 100);
          } else {
            finalPrice = fav.product.price - discount.value;
          }
          finalPrice = Math.max(0, finalPrice);
        }

        return {
          ...productData,
          isLiked: true,
          discount: discountInfo,
          originalPrice: fav.product.price,
          finalPrice: finalPrice,
          hasDiscount: discountInfo !== null,
        };
      });

      res.status(200).json({
        data,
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

module.exports = productController;
