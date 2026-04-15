import { useState, useEffect, useRef } from "react";
import { Loader2, Search, Plus, Trash2 } from "lucide-react";

// Components
import Modal from "../../../components/global/Modal";

// React-Hook-Form && Zod
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createPurchaseInvoiceSchema } from "../../../validation/purcahseInvoice/purcahseInvoice.validate";

// React-Query && Context
import { useCreatePurchaseInvoice } from "../../../store/purcahseInvoice/purcahseInvoice.slice";
import { useGetSuppliers } from "../../../store/supplier/supplier.slice";
import { useGetProducts } from "../../../store/product/product.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "react-hot-toast";

export default function CreatePurchaseInvoice({ isOpen, onClose }) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // State
  const [supplierSearch, setSupplierSearch] = useState("");
  const [debouncedSupplierSearch, setDebouncedSupplierSearch] = useState("");
  const [showSupplierDropdown, setShowSupplierDropdown] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [debouncedProductSearch, setDebouncedProductSearch] = useState("");
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState([]);

  // Refs
  const supplierDropdownRef = useRef(null);
  const productDropdownRef = useRef(null);

  // Mutations
  const createMutation = useCreatePurchaseInvoice();

  // Fetch suppliers and products
  const { data: suppliersData, isLoading: suppliersLoading } = useGetSuppliers(
    1,
    20,
    debouncedSupplierSearch,
  );

  const { data: productsData, isLoading: productsLoading } = useGetProducts(
    1,
    20,
    debouncedProductSearch,
  );

  // React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
    clearErrors,
    control,
  } = useForm({
    resolver: zodResolver(createPurchaseInvoiceSchema),
    defaultValues: {
      supplierId: "",
      items: [],
      notes: "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const selectedSupplierId = watch("supplierId");
  const items = watch("items");

  // Debounce supplier search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSupplierSearch(supplierSearch);
    }, 500);
    return () => clearTimeout(timer);
  }, [supplierSearch]);

  // Debounce product search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedProductSearch(productSearch);
    }, 500);
    return () => clearTimeout(timer);
  }, [productSearch]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        supplierDropdownRef.current &&
        !supplierDropdownRef.current.contains(event.target)
      ) {
        setShowSupplierDropdown(false);
      }
      if (
        productDropdownRef.current &&
        !productDropdownRef.current.contains(event.target)
      ) {
        setShowProductDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Find selected supplier
  const selectedSupplier = suppliersData?.data?.find(
    (s) => s.id === selectedSupplierId,
  );

  // Calculate totals
  const calculateTotals = () => {
    let totalAmount = 0;
    items?.forEach((item) => {
      const quantity = parseFloat(item.quantity) || 0;
      const unitCost = parseFloat(item.unitCost) || 0;
      totalAmount += quantity * unitCost;
    });
    return {
      totalAmount: totalAmount.toFixed(2),
      itemCount: items?.length || 0,
    };
  };

  const totals = calculateTotals();

  // Handlers
  const handleSelectSupplier = (supplier) => {
    setValue("supplierId", supplier.id, { shouldValidate: true });
    setSupplierSearch(supplier.name);
    setShowSupplierDropdown(false);
    clearErrors("supplierId");
  };

  const handleAddProduct = (product) => {
    // Check if product already exists
    const existingIndex = items?.findIndex(
      (item) => item.productId === product.id,
    );

    if (existingIndex >= 0) {
      toast.error(t("Product already added") || "Product already added");
      return;
    }

    append({
      productId: product.id,
      quantity: 1,
      unitCost: parseFloat(product.price) || 0,
    });

    setSelectedProducts([...selectedProducts, product]);
    setProductSearch("");
    setShowProductDropdown(false);
  };

  const handleRemoveProduct = (index) => {
    remove(index);
    const newSelectedProducts = [...selectedProducts];
    newSelectedProducts.splice(index, 1);
    setSelectedProducts(newSelectedProducts);
  };

  const getProductById = (productId) => {
    return selectedProducts.find((p) => p.id === productId);
  };

  const onSubmit = async (data) => {
    try {
      if (!data.items || data.items.length === 0) {
        toast.error(
          t("Please add at least one product") ||
            "Please add at least one product",
        );
        return;
      }

      const finalData = {
        supplierId: data.supplierId,
        items: data.items.map((item) => ({
          productId: item.productId,
          quantity: parseInt(item.quantity),
          unitCost: parseFloat(item.unitCost),
        })),
        notes: data.notes || "",
      };

      await createMutation.mutateAsync(finalData);
      toast.success(
        t("Purchase invoice created successfully!") ||
          "Purchase invoice created successfully!",
      );
      handleClose();
    } catch (error) {
      toast.error(
        t("Failed to create purchase invoice") ||
          "Failed to create purchase invoice",
      );
      console.error("Submit error:", error);
    }
  };

  const handleClose = () => {
    reset();
    setSupplierSearch("");
    setProductSearch("");
    setSelectedProducts([]);
    setShowSupplierDropdown(false);
    setShowProductDropdown(false);
    onClose();
  };

  // Prevent negative number input
  const handleNumberInput = (e) => {
    if (e.key === "-" || e.key === "e" || e.key === "E") {
      e.preventDefault();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t("Create Purchase Invoice") || "Create Purchase Invoice"}
      size="3xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Supplier Selection */}
        <div>
          <label
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Supplier") || "Supplier"}{" "}
            <span style={{ color: theme.colors.error }}>*</span>
          </label>
          <div className="relative" ref={supplierDropdownRef}>
            <Search
              size={18}
              className="absolute left-3 top-1/2 transform -translate-y-1/2"
              style={{ color: theme.colors.textSecondary }}
            />
            <input
              type="text"
              value={supplierSearch}
              onChange={(e) => {
                setSupplierSearch(e.target.value);
                setShowSupplierDropdown(true);
              }}
              onFocus={() => setShowSupplierDropdown(true)}
              placeholder={t("Search suppliers...") || "Search suppliers..."}
              className="w-full pl-10 pr-4 py-2 rounded-lg outline-none transition-colors"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${errors.supplierId ? theme.colors.error : theme.colors.border}`,
                color: theme.colors.text,
              }}
            />

            {/* Supplier Dropdown */}
            {showSupplierDropdown && (
              <div
                className="absolute z-10 w-full mt-1 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                style={{
                  backgroundColor: theme.colors.surface,
                  border: `1px solid ${theme.colors.border}`,
                }}
              >
                {suppliersData?.data?.length > 0 ? (
                  suppliersData.data.map((supplier) => (
                    <button
                      key={supplier.id}
                      type="button"
                      onClick={() => handleSelectSupplier(supplier)}
                      className="w-full px-4 py-3 text-left transition-colors"
                      style={{
                        color: theme.colors.text,
                        backgroundColor:
                          selectedSupplierId === supplier.id
                            ? theme.colors.primaryLight
                            : "transparent",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor =
                          theme.colors.background;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor =
                          selectedSupplierId === supplier.id
                            ? theme.colors.primaryLight
                            : "transparent";
                      }}
                    >
                      <p className="font-medium">{supplier.name}</p>
                      {supplier.company && (
                        <p
                          className="text-sm"
                          style={{ color: theme.colors.textSecondary }}
                        >
                          {supplier.company}
                        </p>
                      )}
                    </button>
                  ))
                ) : (
                  <div
                    className="px-4 py-3 text-center text-sm"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    {suppliersLoading
                      ? t("Loading...") || "Loading..."
                      : t("No suppliers found") || "No suppliers found"}
                  </div>
                )}
              </div>
            )}
          </div>
          {errors.supplierId && (
            <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
              {errors.supplierId.message}
            </p>
          )}

          {/* Selected Supplier Info */}
          {selectedSupplier && (
            <div
              className="mt-3 p-3 rounded-lg"
              style={{
                backgroundColor: theme.colors.primaryLight,
                border: `1px solid ${theme.colors.primary}`,
              }}
            >
              <p
                className="font-semibold"
                style={{ color: theme.colors.primary }}
              >
                {selectedSupplier.name}
              </p>
              {selectedSupplier.company && (
                <p
                  className="text-sm"
                  style={{ color: theme.colors.textSecondary }}
                >
                  {selectedSupplier.company}
                </p>
              )}
              {selectedSupplier.phone && (
                <p
                  className="text-sm"
                  style={{ color: theme.colors.textSecondary }}
                >
                  {selectedSupplier.phone}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Product Selection */}
        <div>
          <label
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Add Products") || "Add Products"}{" "}
            <span style={{ color: theme.colors.error }}>*</span>
          </label>
          <div className="relative" ref={productDropdownRef}>
            <Search
              size={18}
              className="absolute left-3 top-1/2 transform -translate-y-1/2"
              style={{ color: theme.colors.textSecondary }}
            />
            <input
              type="text"
              value={productSearch}
              onChange={(e) => {
                setProductSearch(e.target.value);
                setShowProductDropdown(true);
              }}
              onFocus={() => setShowProductDropdown(true)}
              placeholder={t("Search products...") || "Search products..."}
              className="w-full pl-10 pr-4 py-2 rounded-lg outline-none transition-colors"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
                color: theme.colors.text,
              }}
            />

            {/* Product Dropdown */}
            {showProductDropdown && (
              <div
                className="absolute z-10 w-full mt-1 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                style={{
                  backgroundColor: theme.colors.surface,
                  border: `1px solid ${theme.colors.border}`,
                }}
              >
                {productsData?.data?.length > 0 ? (
                  productsData.data.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => handleAddProduct(product)}
                      className="w-full px-4 py-3 text-left transition-colors flex items-center gap-3"
                      style={{
                        color: theme.colors.text,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor =
                          theme.colors.background;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      {product.proudctImg && (
                        <img
                          src={product.proudctImg}
                          alt={product.name}
                          className="w-10 h-10 object-cover rounded"
                        />
                      )}
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p
                          className="text-sm"
                          style={{ color: theme.colors.textSecondary }}
                        >
                          ${parseFloat(product.price).toFixed(2)} •{" "}
                          {product.category?.name}
                        </p>
                      </div>
                    </button>
                  ))
                ) : (
                  <div
                    className="px-4 py-3 text-center text-sm"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    {productsLoading
                      ? t("Loading...") || "Loading..."
                      : t("No products found") || "No products found"}
                  </div>
                )}
              </div>
            )}
          </div>
          {errors.items && (
            <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
              {errors.items.message}
            </p>
          )}
        </div>

        {/* Items List */}
        {fields.length > 0 && (
          <div>
            <h3
              className="text-lg font-semibold mb-3"
              style={{ color: theme.colors.text }}
            >
              {t("Invoice Items") || "Invoice Items"} ({fields.length})
            </h3>
            <div className="space-y-3">
              {fields.map((field, index) => {
                const product = getProductById(field.productId);
                const quantity = watch(`items.${index}.quantity`) || 0;
                const unitCost = watch(`items.${index}.unitCost`) || 0;
                const totalCost = (
                  parseFloat(quantity) * parseFloat(unitCost)
                ).toFixed(2);

                return (
                  <div
                    key={field.id}
                    className="p-4 rounded-lg"
                    style={{
                      backgroundColor: theme.colors.surface,
                      border: `1px solid ${theme.colors.border}`,
                    }}
                  >
                    <div className="flex items-start gap-4">
                      {/* Product Info */}
                      <div className="flex items-center gap-3 flex-1">
                        {product?.proudctImg && (
                          <img
                            src={product.proudctImg}
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                        )}
                        <div>
                          <p
                            className="font-semibold"
                            style={{ color: theme.colors.text }}
                          >
                            {product?.name || "N/A"}
                          </p>
                          <p
                            className="text-sm"
                            style={{ color: theme.colors.textSecondary }}
                          >
                            {product?.category?.name}
                          </p>
                        </div>
                      </div>

                      {/* Quantity */}
                      <div className="w-32">
                        <label
                          className="block text-xs font-medium mb-1"
                          style={{ color: theme.colors.text }}
                        >
                          {t("Quantity") || "Quantity"}
                        </label>
                        <input
                          type="number"
                          min="1"
                          {...register(`items.${index}.quantity`, {
                            valueAsNumber: true,
                          })}
                          onKeyDown={handleNumberInput}
                          className="w-full px-3 py-2 rounded-lg outline-none transition-colors"
                          style={{
                            backgroundColor: theme.colors.background,
                            border: `1px solid ${errors.items?.[index]?.quantity ? theme.colors.error : theme.colors.border}`,
                            color: theme.colors.text,
                          }}
                        />
                        {errors.items?.[index]?.quantity && (
                          <p
                            className="text-xs mt-1"
                            style={{ color: theme.colors.error }}
                          >
                            {errors.items[index].quantity.message}
                          </p>
                        )}
                      </div>

                      {/* Unit Cost */}
                      <div className="w-32">
                        <label
                          className="block text-xs font-medium mb-1"
                          style={{ color: theme.colors.text }}
                        >
                          {t("Unit Cost") || "Unit Cost"}
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          {...register(`items.${index}.unitCost`, {
                            valueAsNumber: true,
                          })}
                          onKeyDown={handleNumberInput}
                          className="w-full px-3 py-2 rounded-lg outline-none transition-colors"
                          style={{
                            backgroundColor: theme.colors.background,
                            border: `1px solid ${errors.items?.[index]?.unitCost ? theme.colors.error : theme.colors.border}`,
                            color: theme.colors.text,
                          }}
                        />
                        {errors.items?.[index]?.unitCost && (
                          <p
                            className="text-xs mt-1"
                            style={{ color: theme.colors.error }}
                          >
                            {errors.items[index].unitCost.message}
                          </p>
                        )}
                      </div>

                      {/* Total Cost */}
                      <div className="w-32">
                        <label
                          className="block text-xs font-medium mb-1"
                          style={{ color: theme.colors.text }}
                        >
                          {t("Total") || "Total"}
                        </label>
                        <p
                          className="px-3 py-2 rounded-lg font-bold"
                          style={{
                            backgroundColor: theme.colors.successLight,
                            color: theme.colors.success,
                          }}
                        >
                          ${totalCost}
                        </p>
                      </div>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => handleRemoveProduct(index)}
                        className="p-2 rounded-lg transition-colors mt-5"
                        style={{ color: theme.colors.error }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            theme.colors.errorLight;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "transparent";
                        }}
                        title={t("Remove") || "Remove"}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    {/* Hidden input for productId */}
                    <input
                      type="hidden"
                      {...register(`items.${index}.productId`)}
                    />
                  </div>
                );
              })}
            </div>

            {/* Totals Summary */}
            <div
              className="mt-6 p-4 rounded-lg"
              style={{
                backgroundColor: theme.colors.primaryLight,
                border: `2px solid ${theme.colors.primary}`,
              }}
            >
              <div className="flex justify-between items-center">
                <div>
                  <p
                    className="text-sm"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    {t("Total Items") || "Total Items"}: {totals.itemCount}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className="text-sm"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    {t("Grand Total") || "Grand Total"}
                  </p>
                  <p
                    className="text-2xl font-bold"
                    style={{ color: theme.colors.primary }}
                  >
                    ${totals.totalAmount}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Notes */}
        <div>
          <label
            htmlFor="notes"
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Notes") || "Notes"} ({t("optional") || "optional"})
          </label>
          <textarea
            id="notes"
            {...register("notes")}
            placeholder={t("Enter notes...") || "Enter notes..."}
            rows={3}
            className="w-full px-4 py-2 rounded-lg outline-none transition-colors resize-none"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${errors.notes ? theme.colors.error : theme.colors.border}`,
              color: theme.colors.text,
            }}
          />
          {errors.notes && (
            <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
              {errors.notes.message}
            </p>
          )}
        </div>

        {/* Buttons */}
        <div
          className="flex gap-3 justify-end pt-4 border-t"
          style={{ borderColor: theme.colors.border }}
        >
          <button
            type="button"
            onClick={handleClose}
            disabled={createMutation.isLoading}
            className="px-6 py-2 rounded-lg transition-colors disabled:opacity-50"
            style={{
              backgroundColor: theme.colors.border,
              color: theme.colors.text,
            }}
          >
            {t("Cancel") || "Cancel"}
          </button>
          <button
            type="submit"
            disabled={createMutation.isLoading || fields.length === 0}
            className="flex items-center gap-2 px-6 py-2 rounded-lg text-white transition-colors disabled:opacity-50"
            style={{ backgroundColor: theme.colors.primary }}
          >
            {createMutation.isLoading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {t("Creating...") || "Creating..."}
              </>
            ) : (
              <>
                <Plus size={18} />
                {t("Create Invoice") || "Create Invoice"}
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
