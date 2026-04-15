import { useState, useEffect } from "react";
import { X, Loader2, Calendar, Search } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// Components
import Modal from "../../../components/global/Modal";

// React-Hook-Form && Zod
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createDiscountSchema } from "../../../validation/discount/discount.validate";

// React-Query && Context
import { useCreateDiscount } from "../../../store/discount/discount.slice";
import { useGetProducts } from "../../../store/product/product.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "react-hot-toast";

export default function CreateDiscount({ isOpen, onClose }) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // State
  const [productSearch, setProductSearch] = useState("");
  const [debouncedProductSearch, setDebouncedProductSearch] = useState("");
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const [productPage, setProductPage] = useState(1);

  // Mutations
  const createMutation = useCreateDiscount();

  // Fetch products
  const { data: productsData, isLoading: productsLoading } = useGetProducts(
    productPage,
    10,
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
    control,
    clearErrors,
  } = useForm({
    resolver: zodResolver(createDiscountSchema),
    defaultValues: {
      productId: "",
      type: "PERCENTAGE",
      value: "",
      startDate: "",
      endDate: "",
      description: "",
    },
  });

  const selectedProductId = watch("productId");
  const discountType = watch("type");
  const discountValue = watch("value");
  const startDate = watch("startDate");

  // Debounce product search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedProductSearch(productSearch);
      setProductPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [productSearch]);

  // Find selected product
  const selectedProduct = productsData?.data?.find(
    (p) => p.id === selectedProductId,
  );

  // Calculate preview prices
  const calculateDiscount = () => {
    if (!selectedProduct || !discountValue) return null;

    const originalPrice = parseFloat(selectedProduct.price);
    let finalPrice = originalPrice;
    let savedAmount = 0;

    if (discountType === "PERCENTAGE") {
      savedAmount = (originalPrice * parseFloat(discountValue)) / 100;
      finalPrice = originalPrice - savedAmount;
    } else {
      savedAmount = parseFloat(discountValue);
      finalPrice = originalPrice - savedAmount;
    }

    return {
      originalPrice: originalPrice.toFixed(2),
      finalPrice: Math.max(0, finalPrice).toFixed(2),
      savedAmount: savedAmount.toFixed(2),
    };
  };

  const pricePreview = calculateDiscount();

  // Handlers
  const handleSelectProduct = (product) => {
    setValue("productId", product.id, { shouldValidate: true });
    setProductSearch(product.name);
    setShowProductDropdown(false);
    clearErrors("productId");
  };

  const onSubmit = async (data) => {
    try {
      const finalData = {
        productId: data.productId,
        type: data.type,
        value: parseFloat(data.value),
        description: data.description || "",
        startDate: data.startDate || undefined,
        endDate: data.endDate || undefined,
      };

      await createMutation.mutateAsync(finalData);
      toast.success(
        t("Discount created successfully!") || "Discount created successfully!",
      );
      handleClose();
    } catch (error) {
      toast.error(
        t("Failed to create discount") || "Failed to create discount",
      );
      console.error("Submit error:", error);
    }
  };

  const handleClose = () => {
    reset();
    setProductSearch("");
    setShowProductDropdown(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t("Create Discount") || "Create Discount"}
      size="2xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Product Selection */}
        <div>
          <label
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Product") || "Product"}{" "}
            <span style={{ color: theme.colors.error }}>*</span>
          </label>
          <div className="relative">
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
                border: `1px solid ${errors.productId ? theme.colors.error : theme.colors.border}`,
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
                      onClick={() => handleSelectProduct(product)}
                      className="w-full px-4 py-3 text-left transition-colors flex items-center gap-3"
                      style={{
                        color: theme.colors.text,
                        backgroundColor:
                          selectedProductId === product.id
                            ? theme.colors.primaryLight
                            : "transparent",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor =
                          theme.colors.background;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor =
                          selectedProductId === product.id
                            ? theme.colors.primaryLight
                            : "transparent";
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
          {errors.productId && (
            <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
              {errors.productId.message}
            </p>
          )}
        </div>

        {/* Discount Type & Value */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="type"
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {t("Discount Type") || "Discount Type"}{" "}
              <span style={{ color: theme.colors.error }}>*</span>
            </label>
            <select
              id="type"
              {...register("type")}
              className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${errors.type ? theme.colors.error : theme.colors.border}`,
                color: theme.colors.text,
              }}
            >
              <option value="PERCENTAGE">
                {t("Percentage") || "Percentage"}
              </option>
              <option value="AMOUNT">
                {t("Fixed Amount") || "Fixed Amount"}
              </option>
            </select>
            {errors.type && (
              <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
                {errors.type.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="value"
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {t("Value") || "Value"}{" "}
              <span style={{ color: theme.colors.error }}>*</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              max={discountType === "PERCENTAGE" ? "100" : undefined}
              id="value"
              {...register("value", { valueAsNumber: true })}
              placeholder={discountType === "PERCENTAGE" ? "0-100" : "0.00"}
              className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${errors.value ? theme.colors.error : theme.colors.border}`,
                color: theme.colors.text,
              }}
            />
            {errors.value && (
              <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
                {errors.value.message}
              </p>
            )}
          </div>
        </div>

        {/* Price Preview */}
        {pricePreview && (
          <div
            className="p-4 rounded-lg"
            style={{
              backgroundColor: theme.colors.primaryLight,
              border: `1px solid ${theme.colors.primary}`,
            }}
          >
            <h4
              className="font-semibold mb-2"
              style={{ color: theme.colors.primary }}
            >
              {t("Price Preview") || "Price Preview"}
            </h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p style={{ color: theme.colors.textSecondary }}>
                  {t("Original") || "Original"}
                </p>
                <p
                  className="font-semibold line-through"
                  style={{ color: theme.colors.text }}
                >
                  ${pricePreview.originalPrice}
                </p>
              </div>
              <div>
                <p style={{ color: theme.colors.textSecondary }}>
                  {t("Final Price") || "Final Price"}
                </p>
                <p
                  className="font-semibold text-lg"
                  style={{ color: theme.colors.success }}
                >
                  ${pricePreview.finalPrice}
                </p>
              </div>
              <div>
                <p style={{ color: theme.colors.textSecondary }}>
                  {t("You Save") || "You Save"}
                </p>
                <p
                  className="font-semibold"
                  style={{ color: theme.colors.primary }}
                >
                  ${pricePreview.savedAmount}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Date Range */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {t("Start Date") || "Start Date"} ({t("optional") || "optional"})
            </label>
            <Controller
              control={control}
              name="startDate"
              render={({ field }) => (
                <DatePicker
                  selected={field.value ? new Date(field.value) : null}
                  onChange={(date) => {
                    field.onChange(date ? date.toISOString() : "");
                  }}
                  showTimeSelect
                  timeFormat="HH:mm"
                  timeIntervals={15}
                  dateFormat="MMMM d, yyyy h:mm aa"
                  placeholderText={
                    t("Select start date") || "Select start date"
                  }
                  className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
                  style={{
                    backgroundColor: theme.colors.surface,
                    border: `1px solid ${errors.startDate ? theme.colors.error : theme.colors.border}`,
                    color: theme.colors.text,
                  }}
                  wrapperClassName="w-full"
                />
              )}
            />
            {errors.startDate && (
              <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
                {errors.startDate.message}
              </p>
            )}
          </div>

          <div>
            <label
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {t("End Date") || "End Date"} ({t("optional") || "optional"})
            </label>
            <Controller
              control={control}
              name="endDate"
              render={({ field }) => (
                <DatePicker
                  selected={field.value ? new Date(field.value) : null}
                  onChange={(date) => {
                    field.onChange(date ? date.toISOString() : "");
                  }}
                  minDate={startDate ? new Date(startDate) : null}
                  showTimeSelect
                  timeFormat="HH:mm"
                  timeIntervals={15}
                  dateFormat="MMMM d, yyyy h:mm aa"
                  placeholderText={t("Select end date") || "Select end date"}
                  className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
                  style={{
                    backgroundColor: theme.colors.surface,
                    border: `1px solid ${errors.endDate ? theme.colors.error : theme.colors.border}`,
                    color: theme.colors.text,
                  }}
                  wrapperClassName="w-full"
                />
              )}
            />
            {errors.endDate && (
              <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
                {errors.endDate.message}
              </p>
            )}
          </div>
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Description") || "Description"} ({t("optional") || "optional"})
          </label>
          <textarea
            id="description"
            {...register("description")}
            placeholder={
              t("Enter discount description") || "Enter discount description"
            }
            rows={3}
            className="w-full px-4 py-2 rounded-lg outline-none transition-colors resize-none"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${errors.description ? theme.colors.error : theme.colors.border}`,
              color: theme.colors.text,
            }}
          />
          {errors.description && (
            <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
              {errors.description.message}
            </p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-3 justify-end pt-4">
          <button
            type="button"
            onClick={handleClose}
            disabled={createMutation.isLoading}
            className="px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            style={{
              backgroundColor: theme.colors.border,
              color: theme.colors.text,
            }}
          >
            {t("Cancel") || "Cancel"}
          </button>
          <button
            type="submit"
            disabled={createMutation.isLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-colors disabled:opacity-50"
            style={{ backgroundColor: theme.colors.primary }}
          >
            {createMutation.isLoading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {t("Creating...") || "Creating..."}
              </>
            ) : (
              t("Create") || "Create"
            )}
          </button>
        </div>
      </form>

      {/* Custom DatePicker Styles */}
      <style jsx global>{`
        .react-datepicker {
          background-color: ${theme.colors.surface} !important;
          border: 1px solid ${theme.colors.border} !important;
          color: ${theme.colors.text} !important;
        }
        .react-datepicker__header {
          background-color: ${theme.colors.background} !important;
          border-bottom: 1px solid ${theme.colors.border} !important;
        }
        .react-datepicker__current-month,
        .react-datepicker__day-name,
        .react-datepicker-time__header {
          color: ${theme.colors.text} !important;
        }
        .react-datepicker__day {
          color: ${theme.colors.text} !important;
        }
        .react-datepicker__day:hover {
          background-color: ${theme.colors.primaryLight} !important;
        }
        .react-datepicker__day--selected {
          background-color: ${theme.colors.primary} !important;
          color: white !important;
        }
        .react-datepicker__time-container {
          border-left: 1px solid ${theme.colors.border} !important;
        }
        .react-datepicker__time-list-item {
          color: ${theme.colors.text} !important;
        }
        .react-datepicker__time-list-item:hover {
          background-color: ${theme.colors.primaryLight} !important;
        }
      `}</style>
    </Modal>
  );
}
