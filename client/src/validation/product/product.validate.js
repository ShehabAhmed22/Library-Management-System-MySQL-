import { z } from "zod";

// Create Product Schema
export const createProductSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Product name is required")
      .min(2, "Product name must be at least 2 characters")
      .max(200, "Product name must not exceed 200 characters"),

    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .max(2000, "Description must not exceed 2000 characters")
      .optional()
      .or(z.literal("")),

    price: z
      .number({ invalid_type_error: "Price must be a number" })
      .min(0.01, "Price must be greater than 0")
      .max(9999999.99, "Price is too high"),

    barcode: z
      .string()
      .trim()
      .min(1, "Barcode is required")
      .min(3, "Barcode must be at least 3 characters")
      .max(100, "Barcode must not exceed 100 characters"),

    proudctImg: z
      .string()
      .trim()
      .optional()
      .or(z.literal(""))
      .refine(
        (val) => !val || val === "" || z.string().url().safeParse(val).success,
        { message: "Please provide a valid image URL" },
      ),

    stockQuantity: z
      .number({ invalid_type_error: "Stock quantity must be a number" })
      .min(0, "Stock quantity cannot be negative")
      .optional()
      .default(0),

    categoryId: z.string().optional().or(z.literal("")),

    // For creating new category while creating product
    newCategory: z
      .object({
        name: z.string().trim().optional().or(z.literal("")),
        catImg: z.string().trim().optional().or(z.literal("")),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    const hasExistingCategory = data.categoryId && data.categoryId.length > 0;
    const hasNewCategory =
      data.newCategory?.name && data.newCategory.name.trim().length >= 2;

    if (!hasExistingCategory && !hasNewCategory) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please select a category or create a new one",
        path: ["categoryId"],
      });
    }

    // Validate new category name if provided
    if (data.newCategory?.name && data.newCategory.name.trim().length > 0) {
      if (data.newCategory.name.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Category name must be at least 2 characters",
          path: ["newCategory", "name"],
        });
      }
      if (data.newCategory.name.trim().length > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Category name must not exceed 100 characters",
          path: ["newCategory", "name"],
        });
      }
    }

    // Validate new category image URL if provided
    if (data.newCategory?.catImg && data.newCategory.catImg.trim().length > 0) {
      const urlValidation = z.string().url().safeParse(data.newCategory.catImg);
      if (!urlValidation.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please provide a valid image URL",
          path: ["newCategory", "catImg"],
        });
      }
    }
  });

// Update Product Schema
export const updateProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(200, "Product name must not exceed 200 characters")
    .optional(),

  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must not exceed 2000 characters")
    .optional()
    .nullable(),

  price: z
    .number({ invalid_type_error: "Price must be a number" })
    .min(0.01, "Price must be greater than 0")
    .max(9999999.99, "Price is too high")
    .optional(),

  barcode: z
    .string()
    .trim()
    .min(3, "Barcode must be at least 3 characters")
    .max(100, "Barcode must not exceed 100 characters")
    .optional(),

  proudctImg: z
    .string()
    .trim()
    .optional()
    .nullable()
    .refine(
      (val) => !val || val === "" || z.string().url().safeParse(val).success,
      { message: "Please provide a valid image URL" },
    ),

  stockQuantity: z
    .number({ invalid_type_error: "Stock quantity must be a number" })
    .min(0, "Stock quantity cannot be negative")
    .optional(),

  categoryId: z.string().uuid("Invalid category ID").optional(),
});
