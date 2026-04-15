import { z } from "zod";

// Create Supplier Schema
export const createSupplierSchema = z.object({
  name: z
    .string()
    .min(1, "Supplier name is required")
    .min(2, "Supplier name must be at least 2 characters")
    .max(100, "Supplier name must not exceed 100 characters")
    .trim(),

  company: z
    .string()
    .min(2, "Company name must be at least 2 characters")
    .max(150, "Company name must not exceed 150 characters")
    .trim()
    .optional()
    .or(z.literal("")),

  phone: z
    .string()
    .regex(
      /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
      "Invalid phone number format",
    )
    .optional()
    .or(z.literal("")),

  email: z
    .string()
    .email("Invalid email format")
    .toLowerCase()
    .trim()
    .optional()
    .or(z.literal("")),

  address: z
    .string()
    .min(5, "Address must be at least 5 characters")
    .max(500, "Address must not exceed 500 characters")
    .trim()
    .optional()
    .or(z.literal("")),
});

// Update Supplier Schema
export const updateSupplierSchema = z.object({
  name: z
    .string()
    .min(2, "Supplier name must be at least 2 characters")
    .max(100, "Supplier name must not exceed 100 characters")
    .trim()
    .optional(),

  company: z
    .string()
    .min(2, "Company name must be at least 2 characters")
    .max(150, "Company name must not exceed 150 characters")
    .trim()
    .optional()
    .or(z.literal(""))
    .nullable(),

  phone: z
    .string()
    .regex(
      /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
      "Invalid phone number format",
    )
    .optional()
    .or(z.literal(""))
    .nullable(),

  email: z
    .string()
    .email("Invalid email format")
    .toLowerCase()
    .trim()
    .optional()
    .or(z.literal(""))
    .nullable(),

  address: z
    .string()
    .min(5, "Address must be at least 5 characters")
    .max(500, "Address must not exceed 500 characters")
    .trim()
    .optional()
    .or(z.literal(""))
    .nullable(),
});

// Search/Filter Schema
export const supplierSearchSchema = z.object({
  search: z.string().trim().optional(),

  page: z.number().min(1, "Page must be at least 1").optional(),

  limit: z
    .number()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit must not exceed 100")
    .optional(),
});
