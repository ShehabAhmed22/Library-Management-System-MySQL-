import { useState, useEffect, useRef, useCallback } from "react";
import { Upload, Loader2, Search, X } from "lucide-react";
import upload from "../../../upload";

// Components
import Modal from "../../../components/global/Modal";

// React-Hook-Form && Zod
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateProductSchema } from "../../../validation/product/product.validate";

// React-Query && Context
import { useUpdateProduct } from "../../../store/product/product.slice";
import { useGetCategories } from "../../../store/category/category.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "react-hot-toast";

export default function UpdateProduct({ isOpen, onClose, product }) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // State
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [removeImage, setRemoveImage] = useState(false);

  // Category selection state
  const [categorySearch, setCategorySearch] = useState("");
  const [debouncedCategorySearch, setDebouncedCategorySearch] = useState("");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [categoryPage, setCategoryPage] = useState(1);
  const [allCategories, setAllCategories] = useState([]);
  const [hasMoreCategories, setHasMoreCategories] = useState(true);

  // Refs
  const categoryScrollRef = useRef(null);
  const dropdownRef = useRef(null);

  // Mutations
  const updateMutation = useUpdateProduct();

  // Fetch categories with search and pagination
  const { data: categoriesData, isLoading: categoriesLoading } =
    useGetCategories(categoryPage, 20, debouncedCategorySearch);

  // React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(updateProductSchema),
    defaultValues: {
      name: "",
      barcode: "",
      description: "",
      price: 0,
      proudctImg: "",
      stockQuantity: 0,
      categoryId: "",
    },
  });

  const selectedCategoryId = watch("categoryId");

  // Update form when product changes
  useEffect(() => {
    if (product) {
      reset({
        name: product.name || "",
        barcode: product.barcode || "",
        description: product.description || "",
        price: parseFloat(product.price) || 0,
        proudctImg: product.proudctImg || "",
        stockQuantity: parseInt(product.stockQuantity) || 0,
        categoryId: product.category?.id || "",
      });
      setImagePreview(product.proudctImg || null);
      setImageFile(null);
      setRemoveImage(false);
      setCategorySearch(product.category?.name || "");
    }
  }, [product, reset]);

  // Debounce category search (trigger after 2 characters)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (categorySearch.length >= 2 || categorySearch.length === 0) {
        setDebouncedCategorySearch(categorySearch);
        setCategoryPage(1);
        setAllCategories([]);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [categorySearch]);

  // Accumulate categories from pagination
  useEffect(() => {
    if (categoriesData?.data) {
      if (categoryPage === 1) {
        setAllCategories(categoriesData.data);
      } else {
        setAllCategories((prev) => {
          const existingIds = new Set(prev.map((cat) => cat.id));
          const newCategories = categoriesData.data.filter(
            (cat) => !existingIds.has(cat.id),
          );
          return [...prev, ...newCategories];
        });
      }

      setHasMoreCategories(
        categoryPage < (categoriesData.pagination?.totalPages || 1),
      );
    }
  }, [categoriesData, categoryPage]);

  // Handle scroll for infinite loading
  const handleCategoryScroll = useCallback(() => {
    if (!categoryScrollRef.current || categoriesLoading || !hasMoreCategories)
      return;

    const { scrollTop, scrollHeight, clientHeight } = categoryScrollRef.current;

    if (scrollHeight - scrollTop <= clientHeight * 1.5) {
      setCategoryPage((prev) => prev + 1);
    }
  }, [categoriesLoading, hasMoreCategories]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowCategoryDropdown(false);
      }
    };

    if (showCategoryDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showCategoryDropdown]);

  // Handlers
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setRemoveImage(false);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setValue("proudctImg", "", { shouldValidate: true });
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setRemoveImage(true);
    setValue("proudctImg", "", { shouldValidate: true });
  };

  const handleRemoveImageCheckbox = (checked) => {
    if (checked) {
      handleRemoveImage();
    } else {
      setRemoveImage(false);
      if (product?.proudctImg) {
        setImagePreview(product.proudctImg);
        setValue("proudctImg", product.proudctImg, { shouldValidate: true });
      }
    }
  };

  const handleSelectCategory = (category) => {
    setValue("categoryId", category.id, { shouldValidate: true });
    setCategorySearch(category.name);
    setShowCategoryDropdown(false);
  };

  const onSubmit = async (data) => {
    if (!product) return;

    try {
      // Upload new image if selected
      let imageUrl = data.proudctImg;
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

      if (data.name && data.name !== product.name) {
        updatedData.name = data.name;
      }

      if (data.barcode && data.barcode !== product.barcode) {
        updatedData.barcode = data.barcode;
      }

      if (
        data.description !== undefined &&
        data.description !== product.description
      ) {
        updatedData.description = data.description;
      }

      if (data.price && parseFloat(data.price) !== parseFloat(product.price)) {
        updatedData.price = parseFloat(data.price);
      }

      if (
        data.stockQuantity !== undefined &&
        parseInt(data.stockQuantity) !== parseInt(product.stockQuantity)
      ) {
        updatedData.stockQuantity = parseInt(data.stockQuantity);
      }

      if (
        imageFile ||
        removeImage ||
        (imageUrl && imageUrl !== product.proudctImg)
      ) {
        updatedData.proudctImg = imageUrl || null;
      }

      if (data.categoryId && data.categoryId !== product.category?.id) {
        updatedData.categoryId = data.categoryId;
      }

      // Submit only if there are changes
      if (Object.keys(updatedData).length > 0) {
        await updateMutation.mutateAsync({
          productId: product.id,
          productData: updatedData,
        });
        toast.success(t("Updated Success 😎"));
      } else {
        toast.info(t("No changes detected"));
      }

      // Reset and close
      handleClose();
    } catch (error) {
      setIsUploading(false);

      // Handle barcode duplicate error
      if (error.response?.data?.error?.includes("barcode")) {
        toast.error(
          t("A product with this barcode already exists") ||
            "A product with this barcode already exists",
        );
      } else {
        toast.error(t("Updated Failed 😥"));
      }

      console.error("Submit error:", error);
    }
  };

  const handleClose = () => {
    reset();
    setImageFile(null);
    setImagePreview(null);
    setRemoveImage(false);
    setCategorySearch("");
    setShowCategoryDropdown(false);
    setCategoryPage(1);
    setAllCategories([]);
    onClose();
  };

  // Prevent negative number input
  const handleNumberInput = (e) => {
    if (e.key === "-" || e.key === "e" || e.key === "E") {
      e.preventDefault();
    }
  };

  if (!product) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t("Update Product") || "Update Product"}
      size="2xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Product Name */}
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Product Name") || "Product Name"}{" "}
            <span style={{ color: theme.colors.error }}>*</span>
          </label>
          <input
            type="text"
            id="name"
            {...register("name")}
            placeholder={t("Enter product name") || "Enter product name"}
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

        {/* Barcode */}
        <div>
          <label
            htmlFor="barcode"
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Barcode") || "Barcode"}
          </label>
          <input
            type="text"
            id="barcode"
            {...register("barcode")}
            placeholder={t("Enter product barcode") || "Enter product barcode"}
            className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${errors.barcode ? theme.colors.error : theme.colors.border}`,
              color: theme.colors.text,
            }}
          />
          {errors.barcode && (
            <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
              {errors.barcode.message}
            </p>
          )}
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
              t("Enter product description") || "Enter product description"
            }
            rows={4}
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

        {/* Price & Stock - Grid */}
        <div className="grid grid-cols-2 gap-4">
          {/* Price */}
          <div>
            <label
              htmlFor="price"
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {t("Price") || "Price"}{" "}
              <span style={{ color: theme.colors.error }}>*</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              id="price"
              {...register("price", { valueAsNumber: true })}
              onKeyDown={handleNumberInput}
              placeholder="0.00"
              className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${errors.price ? theme.colors.error : theme.colors.border}`,
                color: theme.colors.text,
              }}
            />
            {errors.price && (
              <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
                {errors.price.message}
              </p>
            )}
          </div>

          {/* Stock Quantity */}
          <div>
            <label
              htmlFor="stockQuantity"
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {t("Stock Quantity") || "Stock Quantity"}
            </label>
            <input
              type="number"
              min="0"
              id="stockQuantity"
              {...register("stockQuantity", { valueAsNumber: true })}
              onKeyDown={handleNumberInput}
              placeholder="0"
              className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${errors.stockQuantity ? theme.colors.error : theme.colors.border}`,
                color: theme.colors.text,
              }}
            />
            {errors.stockQuantity && (
              <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
                {errors.stockQuantity.message}
              </p>
            )}
          </div>
        </div>

        {/* Category Selection - Search Only */}
        <div>
          <label
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Category") || "Category"}
          </label>

          <div className="relative" ref={dropdownRef}>
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 transform -translate-y-1/2"
                style={{ color: theme.colors.textSecondary }}
              />
              <input
                type="text"
                value={categorySearch}
                onChange={(e) => {
                  setCategorySearch(e.target.value);
                  if (
                    e.target.value.length >= 2 ||
                    e.target.value.length === 0
                  ) {
                    setShowCategoryDropdown(true);
                  }
                }}
                onFocus={() => {
                  if (
                    categorySearch.length >= 2 ||
                    categorySearch.length === 0
                  ) {
                    setShowCategoryDropdown(true);
                  }
                }}
                placeholder={
                  t("Search categories (min 2 chars)...") ||
                  "Search categories (min 2 chars)..."
                }
                className="w-full pl-10 pr-4 py-2 rounded-lg outline-none transition-colors"
                style={{
                  backgroundColor: theme.colors.surface,
                  border: `1px solid ${errors.categoryId ? theme.colors.error : theme.colors.border}`,
                  color: theme.colors.text,
                }}
              />
              {categorySearch.length > 0 && categorySearch.length < 2 && (
                <span
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs"
                  style={{ color: theme.colors.textSecondary }}
                >
                  {t("Min 2 characters") || "Min 2 characters"}
                </span>
              )}
            </div>

            {/* Dropdown */}
            {showCategoryDropdown &&
              (categorySearch.length >= 2 || categorySearch.length === 0) && (
                <div
                  ref={categoryScrollRef}
                  onScroll={handleCategoryScroll}
                  className="absolute z-10 w-full mt-1 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                  style={{
                    backgroundColor: theme.colors.surface,
                    border: `1px solid ${theme.colors.border}`,
                  }}
                >
                  {allCategories.length > 0 ? (
                    <>
                      {allCategories.map((category) => (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => handleSelectCategory(category)}
                          className="w-full px-4 py-2 text-left transition-colors flex items-center gap-3"
                          style={{
                            color: theme.colors.text,
                            backgroundColor:
                              selectedCategoryId === category.id
                                ? theme.colors.primaryLight
                                : "transparent",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor =
                              theme.colors.background;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor =
                              selectedCategoryId === category.id
                                ? theme.colors.primaryLight
                                : "transparent";
                          }}
                        >
                          {category.catImg && (
                            <img
                              src={category.catImg}
                              alt={category.name}
                              className="w-8 h-8 object-cover rounded"
                            />
                          )}
                          <span>{category.name}</span>
                        </button>
                      ))}
                      {categoriesLoading && (
                        <div
                          className="px-4 py-3 text-center text-sm flex items-center justify-center gap-2"
                          style={{ color: theme.colors.textSecondary }}
                        >
                          <Loader2 size={16} className="animate-spin" />
                          {t("Loading more...") || "Loading more..."}
                        </div>
                      )}
                    </>
                  ) : categoriesLoading ? (
                    <div
                      className="px-4 py-3 text-center text-sm flex items-center justify-center gap-2"
                      style={{ color: theme.colors.textSecondary }}
                    >
                      <Loader2 size={16} className="animate-spin" />
                      {t("Loading...") || "Loading..."}
                    </div>
                  ) : (
                    <div
                      className="px-4 py-3 text-center text-sm"
                      style={{ color: theme.colors.textSecondary }}
                    >
                      {t("No categories found") || "No categories found"}
                    </div>
                  )}
                </div>
              )}

            {errors.categoryId && (
              <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
                {errors.categoryId.message}
              </p>
            )}
          </div>
        </div>

        {/* Current Image Display */}
        {product.proudctImg && !imageFile && !removeImage && (
          <div>
            <label
              className="block text-sm font-medium mb-2"
              style={{ color: theme.colors.text }}
            >
              {t("Current Image") || "Current Image"}
            </label>
            <img
              src={product.proudctImg}
              alt={product.name}
              className="w-full h-64 object-cover rounded-lg"
              style={{ border: `1px solid ${theme.colors.border}` }}
            />
          </div>
        )}

        {/* Product Image Upload */}
        <div>
          <label
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {imageFile || (imagePreview && !product.proudctImg)
              ? t("New Image") || "New Image"
              : t("Update Image") || "Update Image"}{" "}
            ({t("optional") || "optional"})
          </label>

          {imagePreview && imageFile ? (
            <div className="relative">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-64 object-cover rounded-lg"
                style={{ border: `1px solid ${theme.colors.border}` }}
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 p-2 rounded-lg text-white transition-colors"
                style={{ backgroundColor: theme.colors.error }}
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            (!product.proudctImg || removeImage) && (
              <label
                className="flex flex-col items-center justify-center w-full h-64 rounded-lg cursor-pointer transition-colors"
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
                <Upload
                  size={40}
                  style={{ color: theme.colors.textSecondary }}
                />
                <p
                  className="mt-2 text-sm"
                  style={{ color: theme.colors.textSecondary }}
                >
                  {t("Click to upload") || "Click to upload"}
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )
          )}
        </div>

        {/* Image URL Input (Alternative) */}
        <div>
          <label
            htmlFor="proudctImg"
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Or Enter Image URL") || "Or Enter Image URL"}
          </label>
          <input
            type="text"
            id="proudctImg"
            {...register("proudctImg")}
            placeholder="https://example.com/image.jpg"
            disabled={!!imageFile}
            className="w-full px-4 py-2 rounded-lg outline-none transition-colors disabled:opacity-50"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${theme.colors.border}`,
              color: theme.colors.text,
            }}
          />
          {errors.proudctImg && (
            <p className="text-sm mt-1" style={{ color: theme.colors.error }}>
              {errors.proudctImg.message}
            </p>
          )}
        </div>

        {/* Remove Image Option */}
        {product?.proudctImg && !imageFile && (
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
              {t("Remove Image") || "Remove Image"}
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
          >
            {t("Cancel") || "Cancel"}
          </button>
          <button
            type="submit"
            disabled={updateMutation.isLoading || isUploading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-colors disabled:opacity-50"
            style={{ backgroundColor: theme.colors.primary }}
          >
            {updateMutation.isLoading || isUploading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {isUploading
                  ? t("Uploading") || "Uploading"
                  : t("Updating") || "Updating"}
              </>
            ) : (
              t("Update") || "Update"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
