import { z } from "zod";

// Create Order Schema
export const createOrderSchema = z.object({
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
          .max(1000, "Quantity cannot exceed 1000"),
      }),
    )
    .min(1, "At least one item is required")
    .max(50, "Cannot add more than 50 items in a single order"),

  addressName: z
    .string()
    .min(3, "Address name must be at least 3 characters")
    .max(200, "Address name must not exceed 200 characters")
    .trim()
    .optional(),

  addressLat: z
    .string()
    .regex(
      /^-?([0-9]{1,2}|1[0-7][0-9]|180)(\.[0-9]{1,10})?$/,
      "Invalid latitude",
    )
    .optional(),

  addressLng: z
    .string()
    .regex(
      /^-?([0-9]{1,2}|1[0-7][0-9]|180)(\.[0-9]{1,10})?$/,
      "Invalid longitude",
    )
    .optional(),
});

// Update Order Status Schema (ADMIN & CASHIER)
export const updateOrderStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED"], {
    errorMap: () => ({
      message: "Status must be either PENDING, CONFIRMED, or CANCELLED",
    }),
  }),
});

// Search/Filter Schema
export const orderSearchSchema = z.object({
  status: z
    .enum(["PENDING", "CONFIRMED", "CANCELLED"], {
      errorMap: () => ({
        message: "Status must be either PENDING, CONFIRMED, or CANCELLED",
      }),
    })
    .optional(),

  page: z.number().min(1, "Page must be at least 1").optional(),

  limit: z
    .number()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit must not exceed 100")
    .optional(),
});
