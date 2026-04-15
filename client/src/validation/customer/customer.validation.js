import { z } from "zod";

// Create Customer Schema (Name and Phone required, Age optional)
export const createCustomerSchema = z.object({
  name: z
    .string()
    .min(2, "Customer name must be at least 2 characters")
    .max(100, "Customer name must not exceed 100 characters")
    .trim(),

  phone: z
    .string()
    .min(1, "Phone number is required")
    .regex(
      /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
      "Invalid phone number format",
    ),

  age: z
    .string()
    .regex(/^\d+$/, "Age must be a valid number")
    .refine((val) => {
      const num = parseInt(val);
      return num >= 1 && num <= 150;
    }, "Age must be between 1 and 150")
    .optional()
    .or(z.literal("")),
});

// Update Customer Schema (Name and Phone required)
export const updateCustomerSchema = z.object({
  name: z
    .string()
    .min(2, "Customer name must be at least 2 characters")
    .max(100, "Customer name must not exceed 100 characters")
    .trim(),

  phone: z
    .string()
    .min(1, "Phone number is required")
    .regex(
      /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
      "Invalid phone number format",
    ),

  age: z
    .string()
    .regex(/^\d+$/, "Age must be a valid number")
    .refine((val) => {
      if (!val) return true;
      const num = parseInt(val);
      return num >= 1 && num <= 150;
    }, "Age must be between 1 and 150")
    .optional()
    .or(z.literal(""))
    .nullable(),
});

// Search/Filter Schema
export const customerSearchSchema = z.object({
  search: z.string().trim().optional(),

  page: z.number().min(1, "Page must be at least 1").optional(),

  limit: z
    .number()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit must not exceed 100")
    .optional(),
});
