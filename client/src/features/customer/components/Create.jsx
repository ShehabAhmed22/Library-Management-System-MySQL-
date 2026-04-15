import { Loader2, User } from "lucide-react";

// Components
import Modal from "../../../components/global/Modal";

// React-Hook-Form && Zod
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createCustomerSchema } from "../../../validation/customer/customer.validation";

// React-Query && Context
import { useCreateCustomer } from "../../../store/customer/customer.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "react-hot-toast";

export default function CreateCustomer({ isOpen, onClose }) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // Mutation
  const createMutation = useCreateCustomer();

  // React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(createCustomerSchema),
    defaultValues: {
      name: "",
      phone: "",
      age: "",
    },
  });

  // Watch name and phone for button disable logic
  const name = watch("name");
  const phone = watch("phone");

  // Check if required fields are filled
  const isFormValid =
    name && name.trim().length >= 2 && phone && phone.trim().length > 0;

  // Handlers
  const onSubmit = async (data) => {
    try {
      const finalData = {
        name: data.name || "",
        phone: data.phone || "",
        age: data.age || "",
      };

      await createMutation.mutateAsync(finalData);
      toast.success(
        t("Customer created successfully!") || "Customer created successfully!",
      );
      handleClose();
    } catch (error) {
      toast.error(
        t("Failed to create customer") || "Failed to create customer",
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t("Add Customer") || "Add Customer"}
      size="xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Info Message */}
        <div
          className="p-3 rounded-lg flex items-start gap-3"
          style={{
            backgroundColor: theme.colors.primaryLight,
            border: `1px solid ${theme.colors.primary}`,
          }}
        >
          <User
            size={20}
            style={{ color: theme.colors.primary, flexShrink: 0 }}
          />
          <p className="text-sm" style={{ color: theme.colors.textSecondary }}>
            {t("Name and Phone are required. Age is optional.") ||
              "Name and Phone are required. Age is optional."}
          </p>
        </div>

        {/* Name */}
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Customer Name") || "Customer Name"}{" "}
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
              {t("Phone") || "Phone"}{" "}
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
              {t("Age") || "Age"} ({t("optional") || "optional"})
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
            disabled={createMutation.isLoading || !isFormValid}
            className="flex items-center gap-2 px-6 py-2 rounded-lg text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: theme.colors.primary }}
          >
            {createMutation.isLoading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {t("Creating...") || "Creating..."}
              </>
            ) : (
              <>
                <User size={18} />
                {t("Create") || "Create"}
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
