import { z } from "zod";

// Create Return Invoice Schema
export const createReturnInvoiceSchema = z.object({
  supplierId: z
    .string()
    .uuid("Invalid supplier ID")
    .min(1, "Supplier ID is required"),

  items: z
    .array(
      z.object({
        productId: z
          .string()
          .uuid("Invalid product ID")
          .min(1, "Product ID is required"),

        quantity: z
          .number()
          .min(1, "Quantity must be at least 1")
          .max(100000, "Quantity cannot exceed 100,000"),

        unitCost: z
          .number()
          .min(0.01, "Unit cost must be greater than 0")
          .max(999999.99, "Unit cost is too high"),
      }),
    )
    .min(1, "At least one item is required")
    .max(100, "Cannot add more than 100 items in a single invoice"),

  reason: z
    .string()
    .min(3, "Reason must be at least 3 characters")
    .max(1000, "Reason must not exceed 1000 characters")
    .trim()
    .optional()
    .or(z.literal("")),
});

// Update Return Invoice Schema (Only status to DELETED allowed)
export const updateReturnInvoiceSchema = z.object({
  status: z.literal("DELETED", {
    errorMap: () => ({ message: "Only status change to DELETED is allowed" }),
  }),
});

// Search/Filter Schema
export const returnInvoiceSearchSchema = z.object({
  search: z.string().trim().optional(),

  status: z
    .enum(["SUCCESS", "DELETED"], {
      errorMap: () => ({ message: "Status must be either SUCCESS or DELETED" }),
    })
    .optional(),

  supplierId: z.string().uuid("Invalid supplier ID").optional(),

  startDate: z
    .string()
    .datetime("Invalid start date format")
    .optional()
    .or(z.literal("")),

  endDate: z
    .string()
    .datetime("Invalid end date format")
    .optional()
    .or(z.literal("")),

  page: z.number().min(1, "Page must be at least 1").optional(),

  limit: z
    .number()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit must not exceed 100")
    .optional(),
});
