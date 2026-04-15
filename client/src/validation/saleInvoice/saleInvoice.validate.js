import { z } from "zod";

// Create Sale Invoice Schema
export const createSaleInvoiceSchema = z
  .object({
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
            .max(10000, "Quantity cannot exceed 10,000"),
        }),
      )
      .min(1, "At least one item is required")
      .max(100, "Cannot add more than 100 items in a single invoice"),

    // Either customerId or customer object (not both, not neither - both optional)
    customerId: z.string().uuid("Invalid customer ID").optional(),

    customer: z
      .object({
        name: z
          .string()
          .min(2, "Customer name must be at least 2 characters")
          .max(100, "Customer name must not exceed 100 characters")
          .trim()
          .optional(),

        phone: z
          .string()
          .regex(
            /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
            "Invalid phone number format",
          )
          .optional(),

        age: z
          .number()
          .min(1, "Age must be at least 1")
          .max(150, "Age cannot exceed 150")
          .optional(),
      })
      .optional(),
  })
  .refine((data) => !(data.customerId && data.customer), {
    message: "Provide either customerId OR customer data, not both",
    path: ["customerId"],
  });

// Update Sale Invoice Schema (Only status to DELETED allowed)
export const updateSaleInvoiceSchema = z.object({
  status: z.literal("DELETED", {
    errorMap: () => ({ message: "Only status change to DELETED is allowed" }),
  }),
});

// Search/Filter Schema
export const saleInvoiceSearchSchema = z.object({
  search: z.string().trim().optional(),

  status: z
    .enum(["PAID", "DELETED"], {
      errorMap: () => ({ message: "Status must be either PAID or DELETED" }),
    })
    .optional(),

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
