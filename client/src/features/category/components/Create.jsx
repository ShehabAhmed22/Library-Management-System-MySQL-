import { useState } from "react";
import { X, Upload, Loader2 } from "lucide-react";
import upload from "../../../upload";

// React-Hook-Form && Zod
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createCategorySchema } from "../../../validation/category/category.validate";

// React-Query && Context
import { useCreateCategory } from "../../../store/category/category.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";

export default function Create({ isOpen, onClose }) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // State
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // Mutation
  const createMutation = useCreateCategory();

  // React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(createCategorySchema),
    defaultValues: {
      name: "",
      catImg: "",
    },
  });

  const catImgValue = watch("catImg");

  // Handlers
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      // Clear the URL input
      setValue("catImg", "", { shouldValidate: true });
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setValue("catImg", "", { shouldValidate: true });
  };

  const onSubmit = async (data) => {
    try {
      // Upload image if selected
      let imageUrl = data.catImg;
      if (imageFile) {
        setIsUploading(true);
        imageUrl = await upload(imageFile);
        setIsUploading(false);
      }

      // Prepare final data
      const finalData = {
        name: data.name,
        catImg: imageUrl || "",
      };

      // Submit
      await createMutation.mutateAsync(finalData);

      // Reset form and close
      reset();
      setImageFile(null);
      setImagePreview(null);
      onClose();
    } catch (error) {
      setIsUploading(false);
      console.error("Submit error:", error);
    }
  };

  const handleClose = () => {
    reset();
    setImageFile(null);
    setImagePreview(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
      onClick={handleClose}
    >
      <div
        className="rounded-lg shadow-xl max-w-md w-full p-6"
        style={{ backgroundColor: theme.colors.background }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2
            className="text-2xl font-bold"
            style={{ color: theme.colors.text }}
          >
            {t("Create Category")}
          </h2>
          <button
            onClick={handleClose}
            disabled={createMutation.isLoading || isUploading}
            className="p-1 rounded-lg transition-colors disabled:opacity-50"
            style={{ color: theme.colors.textSecondary }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme.colors.border;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Name Input */}
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {t("Name")} <span style={{ color: theme.colors.error }}>*</span>
            </label>
            <input
              type="text"
              id="name"
              {...register("name")}
              placeholder={t("Enter Category Name Please")}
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

          {/* Image Upload */}
          <div>
            <label
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {t("Cat Image")} ({t("optional")})
            </label>

            {/* Image Preview */}
            {imagePreview ? (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-lg"
                  style={{ border: `1px solid ${theme.colors.border}` }}
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute top-2 right-2 p-2 rounded-lg text-white transition-colors"
                  style={{ backgroundColor: theme.colors.error }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = "0.9";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = "1";
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <label
                className="flex flex-col items-center justify-center w-full h-48 rounded-lg cursor-pointer transition-colors"
                style={{
                  backgroundColor: theme.colors.surface,
                  border: `2px dashed ${errors.catImg ? theme.colors.error : theme.colors.border}`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = theme.colors.primary;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = errors.catImg
                    ? theme.colors.error
                    : theme.colors.border;
                }}
              >
                <Upload
                  size={40}
                  style={{ color: theme.colors.textSecondary }}
                />
                <p
                  className="mt-2 text-sm"
                  style={{ color: theme.colors.textSecondary }}
                >
                  {t("ClickToUpload")}
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}

            {errors.catImg && (
              <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
                {errors.catImg.message}
              </p>
            )}
          </div>

          {/* Image URL Input (Alternative) */}
          <div>
            <label
              htmlFor="catImg"
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {t("Or Enter Image URL")}
            </label>
            <input
              type="text"
              id="catImg"
              {...register("catImg")}
              placeholder="https://example.com/image.jpg"
              disabled={!!imageFile}
              className="w-full px-4 py-2 rounded-lg outline-none transition-colors disabled:opacity-50"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
                color: theme.colors.text,
              }}
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={createMutation.isLoading || isUploading}
              className="px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
              style={{
                backgroundColor: theme.colors.border,
                color: theme.colors.text,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = "0.8";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = "1";
              }}
            >
              {t("Cancel")}
            </button>
            <button
              type="submit"
              disabled={createMutation.isLoading || isUploading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-colors disabled:opacity-50"
              style={{ backgroundColor: theme.colors.primary }}
              onMouseEnter={(e) => {
                if (!createMutation.isLoading && !isUploading) {
                  e.currentTarget.style.backgroundColor =
                    theme.colors.primaryHover;
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = theme.colors.primary;
              }}
            >
              {createMutation.isLoading || isUploading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  {isUploading ? t("Uploading") : t("Creating")}
                </>
              ) : (
                t("Create")
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
