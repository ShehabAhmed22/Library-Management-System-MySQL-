import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// Components
import Modal from "../../../components/global/Modal";

// React-Hook-Form && Zod
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateDiscountSchema } from "../../../validation/discount/discount.validate";

// React-Query && Context
import { useUpdateDiscount } from "../../../store/discount/discount.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "react-hot-toast";

export default function UpdateDiscount({ isOpen, onClose, discount }) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // Mutation
  const updateMutation = useUpdateDiscount();

  // React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    control,
  } = useForm({
    resolver: zodResolver(updateDiscountSchema),
    defaultValues: {
      type: "PERCENTAGE",
      value: "",
      status: "ACTIVE",
      startDate: "",
      endDate: "",
      description: "",
    },
  });

  const discountType = watch("type");
  const discountValue = watch("value");
  const startDate = watch("startDate");

  // Update form when discount changes
  useEffect(() => {
    if (discount) {
      reset({
        type: discount.type || "PERCENTAGE",
        value: parseFloat(discount.value) || "",
        status: discount.status || "ACTIVE",
        startDate: discount.startDate || "",
        endDate: discount.endDate || "",
        description: discount.description || "",
      });
    }
  }, [discount, reset]);

  // Calculate preview prices
  const calculateDiscount = () => {
    if (!discount?.product || !discountValue) return null;

    const originalPrice = parseFloat(discount.product.price);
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
  const onSubmit = async (data) => {
    if (!discount) return;

    try {
      const updatedData = {};

      // Only include changed fields
      if (data.type && data.type !== discount.type) {
        updatedData.type = data.type;
      }
      if (data.value && parseFloat(data.value) !== parseFloat(discount.value)) {
        updatedData.value = parseFloat(data.value);
      }
      if (data.status && data.status !== discount.status) {
        updatedData.status = data.status;
      }
      if (data.startDate !== discount.startDate) {
        updatedData.startDate = data.startDate || null;
      }
      if (data.endDate !== discount.endDate) {
        updatedData.endDate = data.endDate || null;
      }
      if (data.description !== discount.description) {
        updatedData.description = data.description || "";
      }

      if (Object.keys(updatedData).length > 0) {
        await updateMutation.mutateAsync({
          discountId: discount.id,
          discountData: updatedData,
        });
        toast.success(
          t("Discount updated successfully!") ||
            "Discount updated successfully!",
        );
      }

      handleClose();
    } catch (error) {
      toast.error(
        t("Failed to update discount") || "Failed to update discount",
      );
      console.error("Submit error:", error);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  if (!discount) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t("Update Discount") || "Update Discount"}
      size="2xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Product Info (Read-only) */}
        <div
          className="p-4 rounded-lg flex items-center gap-3"
          style={{
            backgroundColor: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
          }}
        >
          {discount.product?.proudctImg && (
            <img
              src={discount.product.proudctImg}
              alt={discount.product.name}
              className="w-16 h-16 object-cover rounded-lg"
            />
          )}
          <div>
            <h4 className="font-semibold" style={{ color: theme.colors.text }}>
              {discount.product?.name}
            </h4>
            <p
              className="text-sm"
              style={{ color: theme.colors.textSecondary }}
            >
              ${parseFloat(discount.product?.price).toFixed(2)} •{" "}
              {discount.product?.category?.name}
            </p>
          </div>
        </div>

        {/* Discount Type & Value */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="type"
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {t("Discount Type") || "Discount Type"}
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
              {t("Value") || "Value"}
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

        {/* Status */}
        <div>
          <label
            htmlFor="status"
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Status") || "Status"}
          </label>
          <select
            id="status"
            {...register("status")}
            className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${errors.status ? theme.colors.error : theme.colors.border}`,
              color: theme.colors.text,
            }}
          >
            <option value="ACTIVE">{t("Active") || "Active"}</option>
            <option value="INACTIVE">{t("Inactive") || "Inactive"}</option>
            <option value="EXPIRED">{t("Expired") || "Expired"}</option>
          </select>
          {errors.status && (
            <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
              {errors.status.message}
            </p>
          )}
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
              {t("Start Date") || "Start Date"}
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
                  isClearable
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
              {t("End Date") || "End Date"}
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
                  isClearable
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
            {t("Description") || "Description"}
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
            disabled={updateMutation.isLoading}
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
            disabled={updateMutation.isLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-colors disabled:opacity-50"
            style={{ backgroundColor: theme.colors.primary }}
          >
            {updateMutation.isLoading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {t("Updating...") || "Updating..."}
              </>
            ) : (
              t("Update") || "Update"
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
