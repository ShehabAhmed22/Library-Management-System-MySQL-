import { useState, useCallback } from "react";
import {
  Upload,
  X,
  Loader2,
  Download,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import * as XLSX from "xlsx";

// Components
import Modal from "../../../components/global/Modal";

// React-Query && Context
import { useBulkCreateProducts } from "../../../store/product/product.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "react-hot-toast";

export default function BulkCreateProducts({ isOpen, onClose }) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // State
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState("");
  const [parsedData, setParsedData] = useState([]);
  const [validationErrors, setValidationErrors] = useState([]);
  const [isValidating, setIsValidating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Mutation
  const bulkCreateMutation = useBulkCreateProducts();

  // Download Excel Template
  const handleDownloadTemplate = () => {
    const template = [
      {
        name: "Product Using Existing Category",
        barcode: "BARCODE001",
        description:
          "Delete this row and replace categoryId below with your real UUID",
        price: 99.99,
        stockQuantity: 50,
        proudctImg: "https://example.com/image1.jpg",
        categoryId: "", // PUT YOUR EXISTING CATEGORY UUID HERE (and leave category.name empty)
        "category.name": "",
        "category.catImg": "",
      },
      {
        name: "Product Creating New Category",
        barcode: "BARCODE002",
        description: "This creates a new category automatically",
        price: 149.99,
        stockQuantity: 30,
        proudctImg: "",
        categoryId: "", // Leave empty when creating new category
        "category.name": "Electronics", // Fill this to create new category
        "category.catImg": "https://example.com/electronics.jpg",
      },
      {
        name: "Another New Category Example",
        barcode: "BARCODE003",
        description: "Minimal example with new category",
        price: 79.99,
        stockQuantity: 0,
        proudctImg: "",
        categoryId: "", // Leave empty
        "category.name": "Accessories", // New category name
        "category.catImg": "", // Optional
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(template);

    // Set column widths
    worksheet["!cols"] = [
      { wch: 20 }, // name
      { wch: 15 }, // barcode
      { wch: 40 }, // description
      { wch: 10 }, // price
      { wch: 15 }, // stockQuantity
      { wch: 40 }, // proudctImg
      { wch: 36 }, // categoryId
      { wch: 20 }, // category.name
      { wch: 40 }, // category.catImg
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Products Template");

    // Add instructions sheet
    const instructions = [
      {
        Instruction: "═══════════════════════════════════════════════════════",
      },
      { Instruction: "BULK PRODUCT UPLOAD - INSTRUCTIONS" },
      {
        Instruction: "═══════════════════════════════════════════════════════",
      },
      { Instruction: "" },
      { Instruction: "📋 REQUIRED FIELDS (must fill):" },
      { Instruction: "   • name (product name, min 2 characters)" },
      { Instruction: "   • barcode (unique code, min 3 characters)" },
      { Instruction: "   • price (must be greater than 0)" },
      { Instruction: "" },
      { Instruction: "📂 CATEGORY - PICK ONE OPTION:" },
      { Instruction: "" },
      { Instruction: "   OPTION A: Use Existing Category" },
      {
        Instruction:
          "   ✓ Fill: categoryId (paste your existing category UUID)",
      },
      { Instruction: "   ✓ Leave EMPTY: category.name, category.catImg" },
      { Instruction: "" },
      { Instruction: "   OPTION B: Create New Category" },
      { Instruction: "   ✓ Leave EMPTY: categoryId" },
      { Instruction: "   ✓ Fill: category.name (required, min 2 characters)" },
      { Instruction: "   ✓ Fill: category.catImg (optional image URL)" },
      { Instruction: "" },
      {
        Instruction:
          "   ⚠️ IMPORTANT: Do NOT fill both categoryId AND category.name!",
      },
      { Instruction: "" },
      { Instruction: "📝 OPTIONAL FIELDS:" },
      { Instruction: "   • description (product details)" },
      { Instruction: "   • stockQuantity (defaults to 0 if empty)" },
      { Instruction: "   • proudctImg (product image URL)" },
      { Instruction: "" },
      { Instruction: "📊 EXAMPLE ROWS IN TEMPLATE:" },
      {
        Instruction:
          "   Row 1: Shows how to use existing category (fill categoryId)",
      },
      {
        Instruction:
          "   Row 2: Shows how to create new category (fill category.name)",
      },
      { Instruction: "   Row 3: Another new category example" },
      { Instruction: "" },
      { Instruction: "✅ VALIDATION RULES:" },
      { Instruction: "   • Maximum 100 products per upload" },
      { Instruction: "   • All barcodes must be unique (no duplicates)" },
      { Instruction: "   • Price must be > 0" },
      { Instruction: "   • Stock quantity cannot be negative" },
      { Instruction: "" },
      { Instruction: "🚀 BEFORE UPLOADING:" },
      {
        Instruction: "   1. Delete example rows OR replace with your real data",
      },
      {
        Instruction:
          "   2. Make sure each product has EITHER categoryId OR category.name",
      },
      { Instruction: "   3. Check all barcodes are unique" },
      {
        Instruction: "   4. You can delete this Instructions sheet (optional)",
      },
      { Instruction: "" },
      {
        Instruction: "═══════════════════════════════════════════════════════",
      },
    ];

    const instructionsSheet = XLSX.utils.json_to_sheet(instructions);
    instructionsSheet["!cols"] = [{ wch: 80 }];
    XLSX.utils.book_append_sheet(workbook, instructionsSheet, "Instructions");

    XLSX.writeFile(workbook, "bulk_products_template.xlsx");
    toast.success(t("Template downloaded!") || "Template downloaded!");
  };

  // Validate single product
  const validateProduct = (product, index) => {
    const errors = [];

    // Required fields
    if (!product.name || product.name.trim().length < 2) {
      errors.push({
        row: index + 2,
        field: "name",
        message: "Name is required (min 2 characters)",
      });
    }

    if (!product.barcode || product.barcode.trim().length < 3) {
      errors.push({
        row: index + 2,
        field: "barcode",
        message: "Barcode is required (min 3 characters)",
      });
    }

    if (!product.price || product.price <= 0) {
      errors.push({
        row: index + 2,
        field: "price",
        message: "Price is required and must be greater than 0",
      });
    }

    // Category validation - check if product has EITHER categoryId OR category object
    const hasCategoryId = product.categoryId && product.categoryId.length > 0;
    const hasNewCategory =
      product.category &&
      product.category.name &&
      product.category.name.length >= 2;

    if (!hasCategoryId && !hasNewCategory) {
      errors.push({
        row: index + 2,
        field: "category",
        message: "Either categoryId or category.name is required",
      });
    }

    if (hasCategoryId && hasNewCategory) {
      errors.push({
        row: index + 2,
        field: "category",
        message: "Provide either categoryId or category.name, not both",
      });
    }

    // Validate new category name length if provided
    if (product.category && product.category.name) {
      if (product.category.name.length < 2) {
        errors.push({
          row: index + 2,
          field: "category.name",
          message: "Category name must be at least 2 characters",
        });
      }
    }

    // Optional field validations
    if (product.description && product.description.length > 2000) {
      errors.push({
        row: index + 2,
        field: "description",
        message: "Description must not exceed 2000 characters",
      });
    }

    if (product.stockQuantity !== undefined && product.stockQuantity < 0) {
      errors.push({
        row: index + 2,
        field: "stockQuantity",
        message: "Stock quantity cannot be negative",
      });
    }

    if (product.price > 9999999.99) {
      errors.push({
        row: index + 2,
        field: "price",
        message: "Price is too high (max 9999999.99)",
      });
    }

    return errors;
  };

  // Handle file upload
  const handleFileChange = useCallback(
    (e) => {
      const uploadedFile = e.target.files[0];

      if (!uploadedFile) return;

      // Check file type
      const validTypes = [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel",
      ];

      if (!validTypes.includes(uploadedFile.type)) {
        toast.error(
          t("Please upload a valid Excel file (.xlsx or .xls)") ||
            "Invalid file type",
        );
        return;
      }

      // Check file size (10MB limit)
      if (uploadedFile.size > 10 * 1024 * 1024) {
        toast.error(t("File size must be less than 10MB") || "File too large");
        return;
      }

      setFile(uploadedFile);
      setFileName(uploadedFile.name);
      setValidationErrors([]);
      setParsedData([]);
      setShowPreview(false);
      setIsValidating(true);

      // Parse Excel file
      const reader = new FileReader();

      reader.onload = (event) => {
        try {
          const data = new Uint8Array(event.target.result);
          const workbook = XLSX.read(data, { type: "array" });

          // Get first sheet
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];

          // Convert to JSON
          const jsonData = XLSX.utils.sheet_to_json(worksheet, {
            raw: false,
            defval: "",
          });

          if (jsonData.length === 0) {
            toast.error(t("Excel file is empty") || "Excel file is empty");
            setIsValidating(false);
            return;
          }

          if (jsonData.length > 100) {
            toast.error(
              t("Maximum 100 products allowed per upload") ||
                "Maximum 100 products allowed per upload",
            );
            setIsValidating(false);
            return;
          }

          // Transform and validate data
          const products = jsonData.map((row, index) => {
            const product = {
              name: row.name?.trim() || "",
              barcode: row.barcode?.trim() || "",
              description: row.description?.trim() || "",
              price: parseFloat(row.price) || 0,
              stockQuantity: parseInt(row.stockQuantity) || 0,
              proudctImg: row.proudctImg?.trim() || "",
            };

            // Handle categoryId - only add if it has a real value
            const categoryId = row.categoryId?.trim();
            if (categoryId && categoryId.length > 0) {
              product.categoryId = categoryId;
            }

            // Handle category creation - only if category.name has actual value
            const categoryName = row["category.name"]?.trim();
            if (categoryName && categoryName.length > 0) {
              product.category = {
                name: categoryName,
                catImg: row["category.catImg"]?.trim() || "",
              };
            }

            return product;
          });

          // Validate all products
          let allErrors = [];
          const barcodes = new Set();

          products.forEach((product, index) => {
            // Individual validation
            const productErrors = validateProduct(product, index);
            allErrors = [...allErrors, ...productErrors];

            // Check for duplicate barcodes within file
            if (product.barcode) {
              if (barcodes.has(product.barcode)) {
                allErrors.push({
                  row: index + 2,
                  field: "barcode",
                  message: `Duplicate barcode in file: ${product.barcode}`,
                });
              }
              barcodes.add(product.barcode);
            }
          });

          setParsedData(products);
          setValidationErrors(allErrors);
          setShowPreview(true);
          setIsValidating(false);

          if (allErrors.length === 0) {
            toast.success(
              `${t("File validated successfully!")} ${products.length} ${t("products ready to upload")}` ||
                `File validated! ${products.length} products ready`,
            );
          } else {
            toast.error(
              `${t("Validation failed:")} ${allErrors.length} ${t("errors found")}` ||
                `Validation failed: ${allErrors.length} errors`,
            );
          }
        } catch (error) {
          console.error("Parse error:", error);
          toast.error(
            t("Failed to parse Excel file") || "Failed to parse file",
          );
          setIsValidating(false);
        }
      };

      reader.onerror = () => {
        toast.error(t("Failed to read file") || "Failed to read file");
        setIsValidating(false);
      };

      reader.readAsArrayBuffer(uploadedFile);
    },
    [t],
  );

  // Remove file
  const handleRemoveFile = () => {
    setFile(null);
    setFileName("");
    setParsedData([]);
    setValidationErrors([]);
    setShowPreview(false);
  };

  // Submit bulk products
  const handleSubmit = async () => {
    if (validationErrors.length > 0) {
      toast.error(
        t("Please fix validation errors before submitting") ||
          "Fix errors first",
      );
      return;
    }

    if (parsedData.length === 0) {
      toast.error(t("No products to upload") || "No products to upload");
      return;
    }

    try {
      const response = await bulkCreateMutation.mutateAsync({
        products: parsedData,
      });

      toast.success(
        `${t("Successfully created")} ${response.summary.totalProducts} ${t("products")}!` ||
          `Successfully created ${response.summary.totalProducts} products!`,
      );

      if (response.summary.categoriesCreated > 0) {
        toast.success(
          `${response.summary.categoriesCreated} ${t("new categories created")}` ||
            `${response.summary.categoriesCreated} new categories created`,
        );
      }

      handleClose();
    } catch (error) {
      console.error("Bulk create error:", error);

      // Handle specific errors
      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        toast.error(
          `${t("Upload failed:")} ${errors.length} ${t("errors")}` ||
            `Upload failed: ${errors.length} errors`,
        );

        // Update validation errors with server errors
        const serverErrors = errors.map((err) => ({
          row: err.index + 2,
          field: "server",
          message: err.error,
        }));
        setValidationErrors(serverErrors);
      } else if (error.response?.data?.existingBarcodes) {
        const barcodes = error.response.data.existingBarcodes;
        toast.error(
          `${t("Duplicate barcodes found in database:")} ${barcodes.join(", ")}` ||
            "Duplicate barcodes found",
        );
      } else {
        toast.error(
          error.response?.data?.error ||
            t("Failed to create products") ||
            "Failed to create products",
        );
      }
    }
  };

  const handleClose = () => {
    setFile(null);
    setFileName("");
    setParsedData([]);
    setValidationErrors([]);
    setShowPreview(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t("Bulk Create Products") || "Bulk Create Products"}
      size="3xl"
    >
      <div className="space-y-6">
        {/* Instructions */}
        <div
          className="p-4 rounded-lg"
          style={{
            backgroundColor: theme.colors.primaryLight,
            border: `1px solid ${theme.colors.primary}`,
          }}
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              size={20}
              style={{ color: theme.colors.primary }}
              className="mt-0.5 flex-shrink-0"
            />
            <div>
              <h4
                className="font-semibold mb-2"
                style={{ color: theme.colors.primary }}
              >
                {t("Instructions") || "Instructions"}:
              </h4>
              <ul
                className="text-sm space-y-1"
                style={{ color: theme.colors.text }}
              >
                <li>
                  •{" "}
                  {t("Download the template and fill in your product data") ||
                    "Download template and fill data"}
                </li>
                <li>
                  •{" "}
                  {t("Required fields: name, barcode, price") ||
                    "Required: name, barcode, price"}
                </li>
                <li>
                  •{" "}
                  {t(
                    "Either provide categoryId OR create new with category.name",
                  ) || "Provide categoryId OR category.name"}
                </li>
                <li>
                  • {t("Maximum 100 products per upload") || "Max 100 products"}
                </li>
                <li>
                  • {t("Barcodes must be unique") || "Unique barcodes only"}
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Download Template Button */}
        <div className="flex justify-center">
          <button
            onClick={handleDownloadTemplate}
            className="flex items-center gap-2 px-6 py-3 rounded-lg text-white transition-colors"
            style={{ backgroundColor: theme.colors.success }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = "0.9";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = "1";
            }}
          >
            <Download size={20} />
            {t("Download Excel Template") || "Download Template"}
          </button>
        </div>

        {/* File Upload */}
        <div>
          <label
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Upload Excel File") || "Upload Excel File"}{" "}
            <span style={{ color: theme.colors.error }}>*</span>
          </label>

          {!file ? (
            <label
              className="flex flex-col items-center justify-center w-full h-40 rounded-lg cursor-pointer transition-colors"
              style={{
                backgroundColor: theme.colors.surface,
                border: `2px dashed ${theme.colors.border}`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = theme.colors.primary;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = theme.colors.border;
              }}
            >
              <FileSpreadsheet
                size={48}
                style={{ color: theme.colors.textSecondary }}
              />
              <p
                className="mt-3 text-sm font-medium"
                style={{ color: theme.colors.text }}
              >
                {t("Click to upload Excel file") || "Click to upload"}
              </p>
              <p
                className="mt-1 text-xs"
                style={{ color: theme.colors.textSecondary }}
              >
                {t("Supports .xlsx and .xls files (max 10MB)") ||
                  ".xlsx, .xls (max 10MB)"}
              </p>
              <input
                type="file"
                accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          ) : (
            <div
              className="p-4 rounded-lg flex items-center justify-between"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
              }}
            >
              <div className="flex items-center gap-3">
                <FileSpreadsheet
                  size={24}
                  style={{ color: theme.colors.primary }}
                />
                <div>
                  <p
                    className="font-medium"
                    style={{ color: theme.colors.text }}
                  >
                    {fileName}
                  </p>
                  {parsedData.length > 0 && (
                    <p
                      className="text-sm"
                      style={{ color: theme.colors.textSecondary }}
                    >
                      {parsedData.length} {t("products found") || "products"}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={handleRemoveFile}
                disabled={bulkCreateMutation.isLoading || isValidating}
                className="p-2 rounded-lg transition-colors disabled:opacity-50"
                style={{ color: theme.colors.error }}
                onMouseEnter={(e) => {
                  if (!bulkCreateMutation.isLoading && !isValidating) {
                    e.currentTarget.style.backgroundColor =
                      theme.colors.errorLight;
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                <X size={20} />
              </button>
            </div>
          )}
        </div>

        {/* Validating State */}
        {isValidating && (
          <div
            className="p-4 rounded-lg flex items-center gap-3"
            style={{ backgroundColor: theme.colors.surface }}
          >
            <Loader2
              size={20}
              className="animate-spin"
              style={{ color: theme.colors.primary }}
            />
            <p style={{ color: theme.colors.text }}>
              {t("Validating file...") || "Validating..."}
            </p>
          </div>
        )}

        {/* Validation Errors */}
        {validationErrors.length > 0 && showPreview && (
          <div
            className="p-4 rounded-lg max-h-60 overflow-y-auto"
            style={{
              backgroundColor: theme.colors.errorLight,
              border: `1px solid ${theme.colors.error}`,
            }}
          >
            <h4
              className="font-semibold mb-3 flex items-center gap-2"
              style={{ color: theme.colors.error }}
            >
              <AlertCircle size={18} />
              {validationErrors.length} {t("Validation Errors") || "Errors"}:
            </h4>
            <div className="space-y-2">
              {validationErrors.map((error, index) => (
                <div
                  key={index}
                  className="text-sm p-2 rounded"
                  style={{
                    backgroundColor: theme.colors.surface,
                    color: theme.colors.text,
                  }}
                >
                  <span
                    className="font-semibold"
                    style={{ color: theme.colors.error }}
                  >
                    Row {error.row}
                  </span>
                  {" - "}
                  <span className="font-medium">{error.field}:</span>{" "}
                  {error.message}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Success Preview */}
        {validationErrors.length === 0 &&
          showPreview &&
          parsedData.length > 0 && (
            <div
              className="p-4 rounded-lg"
              style={{
                backgroundColor: theme.colors.successLight,
                border: `1px solid ${theme.colors.success}`,
              }}
            >
              <div className="flex items-start gap-3">
                <CheckCircle
                  size={20}
                  style={{ color: theme.colors.success }}
                  className="mt-0.5"
                />
                <div>
                  <h4
                    className="font-semibold mb-2"
                    style={{ color: theme.colors.success }}
                  >
                    {t("Validation Passed!") || "Ready to Upload"}
                  </h4>
                  <p className="text-sm" style={{ color: theme.colors.text }}>
                    {parsedData.length}{" "}
                    {t("products are ready to be created") || "products ready"}
                  </p>
                  {parsedData.filter((p) => p.category).length > 0 && (
                    <p
                      className="text-sm mt-1"
                      style={{ color: theme.colors.text }}
                    >
                      {parsedData.filter((p) => p.category).length}{" "}
                      {t("new categories will be created") || "new categories"}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

        {/* Products Preview Table */}
        {showPreview && parsedData.length > 0 && (
          <div>
            <h4
              className="font-semibold mb-3"
              style={{ color: theme.colors.text }}
            >
              {t("Preview") || "Preview"} ({parsedData.length}{" "}
              {t("products") || "products"}):
            </h4>
            <div
              className="rounded-lg overflow-hidden max-h-96 overflow-y-auto"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
              }}
            >
              <table className="w-full text-sm">
                <thead
                  className="sticky top-0"
                  style={{ backgroundColor: theme.colors.background }}
                >
                  <tr>
                    <th
                      className="px-3 py-2 text-left"
                      style={{ color: theme.colors.text }}
                    >
                      #
                    </th>
                    <th
                      className="px-3 py-2 text-left"
                      style={{ color: theme.colors.text }}
                    >
                      {t("Name") || "Name"}
                    </th>
                    <th
                      className="px-3 py-2 text-left"
                      style={{ color: theme.colors.text }}
                    >
                      {t("Barcode") || "Barcode"}
                    </th>
                    <th
                      className="px-3 py-2 text-left"
                      style={{ color: theme.colors.text }}
                    >
                      {t("Price") || "Price"}
                    </th>
                    <th
                      className="px-3 py-2 text-left"
                      style={{ color: theme.colors.text }}
                    >
                      {t("Stock") || "Stock"}
                    </th>
                    <th
                      className="px-3 py-2 text-left"
                      style={{ color: theme.colors.text }}
                    >
                      {t("Category") || "Category"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {parsedData.map((product, index) => (
                    <tr
                      key={index}
                      style={{ borderTop: `1px solid ${theme.colors.border}` }}
                    >
                      <td
                        className="px-3 py-2"
                        style={{ color: theme.colors.textSecondary }}
                      >
                        {index + 1}
                      </td>
                      <td
                        className="px-3 py-2"
                        style={{ color: theme.colors.text }}
                      >
                        {product.name}
                      </td>
                      <td
                        className="px-3 py-2"
                        style={{ color: theme.colors.textSecondary }}
                      >
                        {product.barcode}
                      </td>
                      <td
                        className="px-3 py-2 font-semibold"
                        style={{ color: theme.colors.primary }}
                      >
                        ${parseFloat(product.price).toFixed(2)}
                      </td>
                      <td
                        className="px-3 py-2"
                        style={{ color: theme.colors.text }}
                      >
                        {product.stockQuantity}
                      </td>
                      <td
                        className="px-3 py-2"
                        style={{ color: theme.colors.text }}
                      >
                        {product.categoryId ? (
                          <span
                            className="text-xs px-2 py-1 rounded"
                            style={{
                              backgroundColor: theme.colors.primaryLight,
                              color: theme.colors.primary,
                            }}
                          >
                            Existing
                          </span>
                        ) : product.category?.name ? (
                          <span
                            className="text-xs px-2 py-1 rounded"
                            style={{
                              backgroundColor: theme.colors.successLight,
                              color: theme.colors.success,
                            }}
                          >
                            New: {product.category.name}
                          </span>
                        ) : (
                          <span
                            className="text-xs px-2 py-1 rounded"
                            style={{
                              backgroundColor: theme.colors.errorLight,
                              color: theme.colors.error,
                            }}
                          >
                            Missing!
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 justify-end pt-4">
          <button
            type="button"
            onClick={handleClose}
            disabled={bulkCreateMutation.isLoading || isValidating}
            className="px-6 py-2 rounded-lg transition-colors disabled:opacity-50"
            style={{
              backgroundColor: theme.colors.border,
              color: theme.colors.text,
            }}
          >
            {t("Cancel") || "Cancel"}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={
              !file ||
              parsedData.length === 0 ||
              validationErrors.length > 0 ||
              bulkCreateMutation.isLoading ||
              isValidating
            }
            className="flex items-center gap-2 px-6 py-2 rounded-lg text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: theme.colors.primary }}
          >
            {bulkCreateMutation.isLoading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {t("Creating Products...") || "Creating..."}
              </>
            ) : (
              <>
                <Upload size={18} />
                {t("Create") || "Create"}{" "}
                {parsedData.length > 0 && `(${parsedData.length})`}
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
