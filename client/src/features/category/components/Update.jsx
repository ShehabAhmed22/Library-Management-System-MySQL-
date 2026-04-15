import { useEffect, useState } from "react";
import { X, Upload, Loader2 } from "lucide-react";
import upload from "../../../upload";

// React-Hook-Form && Zod
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateCategorySchema } from "../../../validation/category/category.validate";

// React-Query && Context
import { useUpdateCategory } from "../../../store/category/category.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";

export default function Update({ isOpen, onClose, category }) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // State
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [removeImage, setRemoveImage] = useState(false);

  // Mutation
  const updateMutation = useUpdateCategory();

  // React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(updateCategorySchema),
    defaultValues: {
      name: "",
      catImg: "",
    },
  });

  const catImgValue = watch("catImg");

  // Update form when category changes
  useEffect(() => {
    if (category) {
      reset({
        name: category.name || "",
        catImg: category.catImg || "",
      });
      setImagePreview(category.catImg || null);
      setImageFile(null);
      setRemoveImage(false);
    }
  }, [category, reset]);

  // Handlers
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setRemoveImage(false);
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
    setRemoveImage(true);
    setValue("catImg", "", { shouldValidate: true });
  };

  const handleRemoveImageCheckbox = (checked) => {
    if (checked) {
      handleRemoveImage();
    } else {
      setRemoveImage(false);
      if (category?.catImg) {
        setImagePreview(category.catImg);
        setValue("catImg", category.catImg, { shouldValidate: true });
      }
    }
  };

  const onSubmit = async (data) => {
    if (!category) return;

    try {
      // Upload new image if selected
      let imageUrl = data.catImg;
      if (imageFile) {
        setIsUploading(true);
        imageUrl = await upload(imageFile);
        setIsUploading(false);
      }

      // Handle image removal
      if (removeImage) {
        imageUrl = null;
      }

      // Prepare data (only include changed fields)
      const updatedData = {};

      // Check if name changed
      if (data.name && data.name !== category.name) {
        updatedData.name = data.name;
      }

      // Check if image changed
      if (
        imageFile ||
        removeImage ||
        (imageUrl && imageUrl !== category.catImg)
      ) {
        updatedData.catImg = imageUrl || null;
      }

      // Submit only if there are changes
      if (Object.keys(updatedData).length > 0) {
        await updateMutation.mutateAsync({
          categoryId: category.id,
          categoryData: updatedData,
        });
      }

      // Reset and close
      handleClose();
    } catch (error) {
      setIsUploading(false);
      console.error("Submit error:", error);
    }
  };

  const handleClose = () => {
    reset();
    setImageFile(null);
    setImagePreview(null);
    setRemoveImage(false);
    onClose();
  };

  if (!isOpen || !category) return null;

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
            {t("Update Category")}
          </h2>
          <button
            onClick={handleClose}
            disabled={updateMutation.isLoading || isUploading}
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

          {/* Current Image Display */}
          {category.catImg && !imageFile && !removeImage && (
            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: theme.colors.text }}
              >
                {t("Current Image")}
              </label>
              <img
                src={category.catImg}
                alt={category.name}
                className="w-full h-48 object-cover rounded-lg"
                style={{ border: `1px solid ${theme.colors.border}` }}
              />
            </div>
          )}

          {/* Image Upload */}
          <div>
            <label
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {imageFile || (imagePreview && !category.catImg)
                ? t("New Image")
                : t("Update Image")}{" "}
              ({t("optional")})
            </label>

            {/* Image Preview */}
            {imagePreview && imageFile ? (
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
              !category.catImg ||
              (removeImage && (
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
              ))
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

          {/* Remove Image Option */}
          {category?.catImg && !imageFile && (
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="removeImage"
                checked={removeImage}
                onChange={(e) => handleRemoveImageCheckbox(e.target.checked)}
                className="w-4 h-4 cursor-pointer"
              />
              <label
                htmlFor="removeImage"
                className="text-sm cursor-pointer"
                style={{ color: theme.colors.textSecondary }}
              >
                {t("Remove Image")}
              </label>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={updateMutation.isLoading || isUploading}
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
              disabled={updateMutation.isLoading || isUploading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-colors disabled:opacity-50"
              style={{ backgroundColor: theme.colors.primary }}
              onMouseEnter={(e) => {
                if (!updateMutation.isLoading && !isUploading) {
                  e.currentTarget.style.backgroundColor =
                    theme.colors.primaryHover;
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = theme.colors.primary;
              }}
            >
              {updateMutation.isLoading || isUploading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  {isUploading ? t("Uploading") : t("Updating")}
                </>
              ) : (
                t("Update")
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
