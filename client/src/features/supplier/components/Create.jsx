import { Loader2 } from "lucide-react";

// Components
import Modal from "../../../components/global/Modal";

// React-Hook-Form && Zod
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createSupplierSchema } from "../../../validation/supplier/supplier.validate";

// React-Query && Context
import { useCreateSupplier } from "../../../store/supplier/supplier.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "react-hot-toast";

export default function CreateSupplier({ isOpen, onClose }) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // Mutation
  const createMutation = useCreateSupplier();

  // React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(createSupplierSchema),
    defaultValues: {
      name: "",
      company: "",
      phone: "",
      email: "",
      address: "",
    },
  });

  // Handlers
  const onSubmit = async (data) => {
    try {
      const finalData = {
        name: data.name,
        company: data.company || "",
        phone: data.phone || "",
        email: data.email || "",
        address: data.address || "",
      };

      await createMutation.mutateAsync(finalData);
      toast.success(
        t("Supplier created successfully!") || "Supplier created successfully!",
      );
      handleClose();
    } catch (error) {
      toast.error(
        t("Failed to create supplier") || "Failed to create supplier",
      );
      console.error("Submit error:", error);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t("Add Supplier") || "Add Supplier"}
      size="xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Name */}
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Supplier Name") || "Supplier Name"}{" "}
            <span style={{ color: theme.colors.error }}>*</span>
          </label>
          <input
            type="text"
            id="name"
            {...register("name")}
            placeholder={t("Enter supplier name") || "Enter supplier name"}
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

        {/* Company */}
        <div>
          <label
            htmlFor="company"
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Company") || "Company"} ({t("optional") || "optional"})
          </label>
          <input
            type="text"
            id="company"
            {...register("company")}
            placeholder={t("Enter company name") || "Enter company name"}
            className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${errors.company ? theme.colors.error : theme.colors.border}`,
              color: theme.colors.text,
            }}
          />
          {errors.company && (
            <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
              {errors.company.message}
            </p>
          )}
        </div>

        {/* Phone & Email */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {t("Phone") || "Phone"} ({t("optional") || "optional"})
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
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {t("Email") || "Email"} ({t("optional") || "optional"})
            </label>
            <input
              type="email"
              id="email"
              {...register("email")}
              placeholder="supplier@example.com"
              className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${errors.email ? theme.colors.error : theme.colors.border}`,
                color: theme.colors.text,
              }}
            />
            {errors.email && (
              <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
                {errors.email.message}
              </p>
            )}
          </div>
        </div>

        {/* Address */}
        <div>
          <label
            htmlFor="address"
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Address") || "Address"} ({t("optional") || "optional"})
          </label>
          <textarea
            id="address"
            {...register("address")}
            placeholder={t("Enter address") || "Enter address"}
            rows={3}
            className="w-full px-4 py-2 rounded-lg outline-none transition-colors resize-none"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${errors.address ? theme.colors.error : theme.colors.border}`,
              color: theme.colors.text,
            }}
          />
          {errors.address && (
            <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
              {errors.address.message}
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
    </Modal>
  );
}
