import { useEffect } from "react";
import { Loader2, User } from "lucide-react";

// Components
import Modal from "../../../components/global/Modal";

// React-Hook-Form && Zod
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateCustomerSchema } from "../../../validation/customer/customer.validation";

// React-Query && Context
import { useUpdateCustomer } from "../../../store/customer/customer.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "react-hot-toast";

export default function UpdateCustomer({ isOpen, onClose, customer }) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // Mutation
  const updateMutation = useUpdateCustomer();

  // React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(updateCustomerSchema),
    defaultValues: {
      name: "",
      phone: "",
      age: "",
    },
  });

  // Update form when customer changes
  useEffect(() => {
    if (customer) {
      reset({
        name: customer.name || "",
        phone: customer.phone || "",
        age: customer.age || "",
      });
    }
  }, [customer, reset]);

  // Handlers
  const onSubmit = async (data) => {
    if (!customer) return;

    try {
      const updatedData = {};

      // Only include changed fields
      if (data.name !== customer.name) {
        updatedData.name = data.name || null;
      }
      if (data.phone !== customer.phone) {
        updatedData.phone = data.phone || null;
      }
      if (data.age !== customer.age) {
        updatedData.age = data.age || null;
      }

      // Check if any changes were made
      if (Object.keys(updatedData).length === 0) {
        toast.info(t("No changes were made") || "No changes were made");
        handleClose();
        return;
      }

      await updateMutation.mutateAsync({
        customerId: customer.id,
        customerData: updatedData,
      });
      toast.success(
        t("Customer updated successfully!") || "Customer updated successfully!",
      );
      handleClose();
    } catch (error) {
      toast.error(
        t("Failed to update customer") || "Failed to update customer",
      );
      console.error("Submit error:", error);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  // Prevent negative and non-numeric input for age
  const handleAgeInput = (e) => {
    if (
      e.key === "-" ||
      e.key === "e" ||
      e.key === "E" ||
      e.key === "." ||
      e.key === "+"
    ) {
      e.preventDefault();
    }
  };

  if (!customer) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t("Update Customer") || "Update Customer"}
      size="xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Customer ID Display */}
        <div
          className="p-3 rounded-lg"
          style={{
            backgroundColor: theme.colors.background,
            border: `1px solid ${theme.colors.border}`,
          }}
        >
          <p
            className="text-xs font-semibold mb-1"
            style={{ color: theme.colors.textSecondary }}
          >
            {t("Customer ID") || "Customer ID"}:
          </p>
          <p className="text-sm font-mono" style={{ color: theme.colors.text }}>
            {customer.id}
          </p>
        </div>

        {/* Name */}
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Customer Name") || "Customer Name"}
            <span style={{ color: theme.colors.error }}>*</span>
          </label>
          <input
            type="text"
            id="name"
            {...register("name")}
            placeholder={t("Enter customer name") || "Enter customer name"}
            className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${errors.name ? theme.colors.error : theme.colors.border}`,
              color: theme.colors.text,
            }}
          />
          {errors.name && (
            <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Phone & Age */}
        <div className="grid grid-cols-2 gap-4">
          {/* Phone */}
          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {t("Phone") || "Phone"}
              <span style={{ color: theme.colors.error }}>*</span>
            </label>
            <input
              type="tel"
              id="phone"
              {...register("phone")}
              placeholder="+1234567890"
              className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${errors.phone ? theme.colors.error : theme.colors.border}`,
                color: theme.colors.text,
              }}
            />
            {errors.phone && (
              <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
                {errors.phone.message}
              </p>
            )}
            <p
              className="text-xs mt-1"
              style={{ color: theme.colors.textSecondary }}
            >
              {t("Format: +1234567890 or 1234567890") ||
                "Format: +1234567890 or 1234567890"}
            </p>
          </div>

          {/* Age */}
          <div>
            <label
              htmlFor="age"
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {t("Age") || "Age"}
            </label>
            <input
              type="number"
              id="age"
              min="1"
              max="150"
              {...register("age")}
              onKeyDown={handleAgeInput}
              placeholder={t("Enter age") || "Enter age"}
              className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${errors.age ? theme.colors.error : theme.colors.border}`,
                color: theme.colors.text,
              }}
            />
            {errors.age && (
              <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
                {errors.age.message}
              </p>
            )}
            <p
              className="text-xs mt-1"
              style={{ color: theme.colors.textSecondary }}
            >
              {t("Range: 1-150 years") || "Range: 1-150 years"}
            </p>
          </div>
        </div>

        {/* Created Date */}
        <div
          className="p-3 rounded-lg"
          style={{
            backgroundColor: theme.colors.background,
            border: `1px solid ${theme.colors.border}`,
          }}
        >
          <p
            className="text-xs font-semibold mb-1"
            style={{ color: theme.colors.textSecondary }}
          >
            {t("Created On") || "Created On"}:
          </p>
          <p className="text-sm" style={{ color: theme.colors.text }}>
            {new Date(customer.createdAt).toLocaleString()}
          </p>
        </div>

        {/* Buttons */}
        <div
          className="flex gap-3 justify-end pt-4 border-t"
          style={{ borderColor: theme.colors.border }}
        >
          <button
            type="button"
            onClick={handleClose}
            disabled={updateMutation.isLoading}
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
            disabled={updateMutation.isLoading}
            className="flex items-center gap-2 px-6 py-2 rounded-lg text-white transition-colors disabled:opacity-50"
            style={{ backgroundColor: theme.colors.primary }}
          >
            {updateMutation.isLoading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {t("Updating...") || "Updating..."}
              </>
            ) : (
              <>
                <User size={18} />
                {t("Update") || "Update"}
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
