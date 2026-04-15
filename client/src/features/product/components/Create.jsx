import { useState, useEffect, useRef, useCallback } from "react";
import { Upload, Loader2, Search, Plus, X } from "lucide-react";
import upload from "../../../upload";

// Components
import Modal from "../../../components/global/Modal";

// React-Hook-Form && Zod
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createProductSchema } from "../../../validation/product/product.validate";

// React-Query && Context
import { useCreateProduct } from "../../../store/product/product.slice";
import { useGetCategories } from "../../../store/category/category.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "react-hot-toast";

export default function CreateProduct({ isOpen, onClose }) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // State
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // Category image state
  const [categoryImageFile, setCategoryImageFile] = useState(null);
  const [categoryImagePreview, setCategoryImagePreview] = useState(null);
  const [isCategoryImageUploading, setIsCategoryImageUploading] =
    useState(false);

  // Category selection state
  const [categorySearch, setCategorySearch] = useState("");
  const [debouncedCategorySearch, setDebouncedCategorySearch] = useState("");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showNewCategoryForm, setShowNewCategoryForm] = useState(false);
  const [categoryPage, setCategoryPage] = useState(1);
  const [allCategories, setAllCategories] = useState([]);
  const [hasMoreCategories, setHasMoreCategories] = useState(true);

  // Refs
  const categoryScrollRef = useRef(null);
  const dropdownRef = useRef(null);

  // Mutations
  const createMutation = useCreateProduct();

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
    clearErrors,
    trigger,
  } = useForm({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: "",
      barcode: "",
      description: "",
      price: "",
      proudctImg: "",
      stockQuantity: "",
      categoryId: "",
      newCategory: {
        name: "",
        catImg: "",
      },
    },
  });

  const selectedCategoryId = watch("categoryId");
  const newCategoryData = watch("newCategory");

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
    setValue("proudctImg", "", { shouldValidate: true });
  };

  // Category Image Handlers
  const handleCategoryImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCategoryImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCategoryImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setValue("newCategory.catImg", "", { shouldValidate: true });
    }
  };

  const handleRemoveCategoryImage = () => {
    setCategoryImageFile(null);
    setCategoryImagePreview(null);
    setValue("newCategory.catImg", "", { shouldValidate: true });
  };

  const handleSelectCategory = (category) => {
    setValue("categoryId", category.id, { shouldValidate: true });
    setValue("newCategory", { name: "", catImg: "" });
    setCategorySearch(category.name);
    setShowCategoryDropdown(false);
    setShowNewCategoryForm(false);
    clearErrors("categoryId");
    clearErrors("newCategory");
  };

  const handleToggleNewCategory = () => {
    const newState = !showNewCategoryForm;
    setShowNewCategoryForm(newState);

    if (newState) {
      // Switching TO new category form
      setValue("categoryId", "");
      setCategorySearch("");
      setValue("newCategory.name", "");
      setValue("newCategory.catImg", "");
      setCategoryImageFile(null);
      setCategoryImagePreview(null);
      clearErrors("categoryId");
    } else {
      // Switching FROM new category form
      setValue("newCategory", { name: "", catImg: "" });
      setCategoryImageFile(null);
      setCategoryImagePreview(null);
      clearErrors(["newCategory.name", "newCategory.catImg"]);
    }
  };

  const onSubmit = async (data) => {
    try {
      // Upload product image if selected
      let productImageUrl = data.proudctImg;
      if (imageFile) {
        setIsUploading(true);
        productImageUrl = await upload(imageFile);
        setIsUploading(false);
      }

      // Upload category image if in new category mode and image is selected
      let categoryImageUrl = "";
      if (showNewCategoryForm && categoryImageFile) {
        setIsCategoryImageUploading(true);
        categoryImageUrl = await upload(categoryImageFile);
        setIsCategoryImageUploading(false);
      } else if (showNewCategoryForm && data.newCategory?.catImg) {
        categoryImageUrl = data.newCategory.catImg;
      }

      // Prepare final data
      const finalData = {
        name: data.name,
        barcode: data.barcode,
        description: data.description || "",
        price: parseFloat(data.price),
        proudctImg: productImageUrl || "",
        stockQuantity: parseInt(data.stockQuantity) || 0,
      };

      // Add category data
      if (showNewCategoryForm && data.newCategory?.name) {
        // Creating new category
        finalData.category = {
          name: data.newCategory.name,
          catImg: categoryImageUrl || "",
        };
      } else if (data.categoryId) {
        // Using existing category
        finalData.categoryId = data.categoryId;
      } else {
        // No category provided
        toast.error(
          t("Please select a category or create a new one") ||
            "Please select a category",
        );
        return;
      }

      // Submit
      await createMutation.mutateAsync(finalData);
      toast.success(
        t("Product created successfully!") || "Product created successfully!",
      );

      // Reset and close
      handleClose();
    } catch (error) {
      setIsUploading(false);
      setIsCategoryImageUploading(false);

      // Handle barcode duplicate error
      if (error.response?.data?.error?.includes("barcode")) {
        toast.error(
          t("A product with this barcode already exists") ||
            "A product with this barcode already exists",
        );
      } else {
        toast.error(
          t("Failed to create product") || "Failed to create product",
        );
      }

      console.error("Submit error:", error);
    }
  };

  const handleClose = () => {
    reset();
    setImageFile(null);
    setImagePreview(null);
    setCategoryImageFile(null);
    setCategoryImagePreview(null);
    setCategorySearch("");
    setShowCategoryDropdown(false);
    setShowNewCategoryForm(false);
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t("Create Product") || "Create Product"}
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
            {t("Barcode") || "Barcode"}{" "}
            <span style={{ color: theme.colors.error }}>*</span>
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

        {/* Category Selection */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label
              className="block text-sm font-medium"
              style={{ color: theme.colors.text }}
            >
              {t("Category") || "Category"}{" "}
              <span style={{ color: theme.colors.error }}>*</span>
            </label>
            <button
              type="button"
              onClick={handleToggleNewCategory}
              className="flex items-center gap-1 text-sm px-3 py-1 rounded-lg transition-colors"
              style={{
                backgroundColor: showNewCategoryForm
                  ? theme.colors.error
                  : theme.colors.primary,
                color: "white",
              }}
            >
              {showNewCategoryForm ? (
                <>
                  <X size={14} />
                  {t("Cancel") || "Cancel"}
                </>
              ) : (
                <>
                  <Plus size={14} />
                  {t("New Category") || "New Category"}
                </>
              )}
            </button>
          </div>

          {!showNewCategoryForm ? (
            /* Select Existing Category */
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

              {errors.categoryId && !showNewCategoryForm && (
                <p
                  className="text-sm mt-1"
                  style={{ color: theme.colors.error }}
                >
                  {errors.categoryId.message}
                </p>
              )}
            </div>
          ) : (
            /* Create New Category Form */
            <div
              className="space-y-3 p-4 rounded-lg"
              style={{ backgroundColor: theme.colors.surface }}
            >
              {/* Category Name */}
              <div>
                <label
                  htmlFor="newCategoryName"
                  className="block text-sm font-medium mb-2"
                  style={{ color: theme.colors.text }}
                >
                  {t("Category Name") || "Category Name"}{" "}
                  <span style={{ color: theme.colors.error }}>*</span>
                </label>
                <input
                  type="text"
                  id="newCategoryName"
                  {...register("newCategory.name")}
                  placeholder={
                    t("Enter category name") || "Enter category name"
                  }
                  className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
                  style={{
                    backgroundColor: theme.colors.background,
                    border: `1px solid ${errors.newCategory?.name ? theme.colors.error : theme.colors.border}`,
                    color: theme.colors.text,
                  }}
                />
                {errors.newCategory?.name && (
                  <p
                    className="text-sm mt-1"
                    style={{ color: theme.colors.error }}
                  >
                    {errors.newCategory.name.message}
                  </p>
                )}
              </div>

              {/* Category Image Upload */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: theme.colors.text }}
                >
                  {t("Category Image") || "Category Image"} (
                  {t("optional") || "optional"})
                </label>

                {categoryImagePreview ? (
                  <div className="relative">
                    <img
                      src={categoryImagePreview}
                      alt="Category Preview"
                      className="w-full h-32 object-cover rounded-lg"
                      style={{ border: `1px solid ${theme.colors.border}` }}
                    />
                    <button
                      type="button"
                      onClick={handleRemoveCategoryImage}
                      className="absolute top-2 right-2 p-2 rounded-lg text-white transition-colors"
                      style={{ backgroundColor: theme.colors.error }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <label
                    className="flex flex-col items-center justify-center w-full h-32 rounded-lg cursor-pointer transition-colors"
                    style={{
                      backgroundColor: theme.colors.background,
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
                      size={32}
                      style={{ color: theme.colors.textSecondary }}
                    />
                    <p
                      className="mt-2 text-xs"
                      style={{ color: theme.colors.textSecondary }}
                    >
                      {t("Click to upload category image") || "Click to upload"}
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCategoryImageChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Category Image URL (Alternative) */}
              <div>
                <label
                  htmlFor="newCategoryImg"
                  className="block text-sm font-medium mb-2"
                  style={{ color: theme.colors.text }}
                >
                  {t("Or Enter Image URL") || "Or Enter Image URL"}
                </label>
                <input
                  type="text"
                  id="newCategoryImg"
                  {...register("newCategory.catImg")}
                  placeholder="https://example.com/category-image.jpg"
                  disabled={!!categoryImageFile}
                  className="w-full px-4 py-2 rounded-lg outline-none transition-colors disabled:opacity-50"
                  style={{
                    backgroundColor: theme.colors.background,
                    border: `1px solid ${errors.newCategory?.catImg ? theme.colors.error : theme.colors.border}`,
                    color: theme.colors.text,
                  }}
                />
                {errors.newCategory?.catImg && (
                  <p
                    className="text-sm mt-1"
                    style={{ color: theme.colors.error }}
                  >
                    {errors.newCategory.catImg.message}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Product Image Upload */}
        <div>
          <label
            className="block text-sm font-medium mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Product Image") || "Product Image"} (
            {t("optional") || "optional"})
          </label>

          {imagePreview ? (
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
              <Upload size={40} style={{ color: theme.colors.textSecondary }} />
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

        {/* Buttons */}
        <div className="flex gap-3 justify-end pt-4">
          <button
            type="button"
            onClick={handleClose}
            disabled={
              createMutation.isLoading ||
              isUploading ||
              isCategoryImageUploading
            }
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
            disabled={
              createMutation.isLoading ||
              isUploading ||
              isCategoryImageUploading
            }
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-colors disabled:opacity-50"
            style={{ backgroundColor: theme.colors.primary }}
          >
            {createMutation.isLoading ||
            isUploading ||
            isCategoryImageUploading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {isCategoryImageUploading
                  ? t("Uploading Category Image...") ||
                    "Uploading Category Image..."
                  : isUploading
                    ? t("Uploading Product Image...") ||
                      "Uploading Product Image..."
                    : t("Creating...") || "Creating..."}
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
