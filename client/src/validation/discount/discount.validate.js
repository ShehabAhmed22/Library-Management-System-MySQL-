import { z } from "zod";

// Create Discount Schema
export const createDiscountSchema = z
  .object({
    productId: z
      .string()
      .uuid("Invalid product ID")
      .min(1, "Product ID is required"),

    type: z.enum(["PERCENTAGE", "AMOUNT"], {
      errorMap: () => ({ message: "Type must be either PERCENTAGE or AMOUNT" }),
    }),

    value: z
      .number()
      .min(0, "Value must be positive")
      .refine((val) => val >= 0, {
        message: "Value must be positive",
      }),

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

    description: z
      .string()
      .max(500, "Description must not exceed 500 characters")
      .trim()
      .optional()
      .or(z.literal("")),
  })
  .refine(
    (data) => {
      if (data.type === "PERCENTAGE") {
        return data.value <= 100;
      }
      return true;
    },
    {
      message: "Percentage value cannot exceed 100",
      path: ["value"],
    },
  )
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.startDate) < new Date(data.endDate);
      }
      return true;
    },
    {
      message: "End date must be after start date",
      path: ["endDate"],
    },
  );

// Update Discount Schema
export const updateDiscountSchema = z
  .object({
    type: z
      .enum(["PERCENTAGE", "AMOUNT"], {
        errorMap: () => ({
          message: "Type must be either PERCENTAGE or AMOUNT",
        }),
      })
      .optional(),

    value: z.number().min(0, "Value must be positive").optional(),

    status: z
      .enum(["ACTIVE", "INACTIVE", "EXPIRED"], {
        errorMap: () => ({
          message: "Status must be either ACTIVE, INACTIVE, or EXPIRED",
        }),
      })
      .optional(),

    startDate: z
      .string()
      .datetime("Invalid start date format")
      .optional()
      .or(z.literal(""))
      .nullable(),

    endDate: z
      .string()
      .datetime("Invalid end date format")
      .optional()
      .or(z.literal(""))
      .nullable(),

    description: z
      .string()
      .max(500, "Description must not exceed 500 characters")
      .trim()
      .optional()
      .nullable(),
  })
  .refine(
    (data) => {
      if (data.type === "PERCENTAGE" && data.value !== undefined) {
        return data.value <= 100;
      }
      return true;
    },
    {
      message: "Percentage value cannot exceed 100",
      path: ["value"],
    },
  )
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.startDate) < new Date(data.endDate);
      }
      return true;
    },
    {
      message: "End date must be after start date",
      path: ["endDate"],
    },
  );

// Search/Filter Schema
export const discountSearchSchema = z.object({
  status: z
    .enum(["ACTIVE", "INACTIVE", "EXPIRED"], {
      errorMap: () => ({
        message: "Status must be either ACTIVE, INACTIVE, or EXPIRED",
      }),
    })
    .optional(),

  type: z
    .enum(["PERCENTAGE", "AMOUNT"], {
      errorMap: () => ({ message: "Type must be either PERCENTAGE or AMOUNT" }),
    })
    .optional(),

  page: z.number().min(1, "Page must be at least 1").optional(),

  limit: z
    .number()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit must not exceed 100")
    .optional(),
});
