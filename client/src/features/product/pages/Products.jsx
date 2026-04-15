import { Suspense, useState, useMemo, useCallback, useEffect } from "react";
import {
  Search,
  Plus,
  Trash2,
  Edit,
  ChevronLeft,
  ChevronRight,
  Heart,
  Filter,
  Upload,
} from "lucide-react";

// Table
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";

// Components
import { ApiErrorBoundary } from "../../../components/error/ApiErrorBoundary";
import { ComponentLoader } from "../../../components/loading/ComponentLoader";
import { DataLoader } from "../../../components/loading/DataLoader";
import CreateProduct from "../components/Create";
import UpdateProduct from "../components/Update";
import DeleteProduct from "../components/Delete";
import BulkCreateProducts from "../components/BulkCreateProducts";

// React-Query && Context
import {
  useGetProducts,
  useDeleteProduct,
  useToggleFavourite,
} from "../../../store/product/product.slice";
import { useGetCategories } from "../../../store/category/category.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";

// Main Products Component
function ProductsContent() {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // State
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [showCategoryFilter, setShowCategoryFilter] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isBulkCreateModalOpen, setIsBulkCreateModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search.length >= 2 || search.length === 0) {
        setDebouncedSearch(search);
        setPage(1);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  // Queries
  const { data, isLoading, error } = useGetProducts(
    page,
    limit,
    debouncedSearch,
    categoryFilter,
  );
  const { data: categoriesData } = useGetCategories(1, 100, "");
  const deleteMutation = useDeleteProduct();
  const toggleFavouriteMutation = useToggleFavourite();

  // Handle toggle favourite
  const handleToggleFavourite = useCallback(
    async (productId, e) => {
      e.stopPropagation();
      try {
        await toggleFavouriteMutation.mutateAsync(productId);
      } catch (error) {
        console.error("Failed to toggle favourite:", error);
      }
    },
    [toggleFavouriteMutation],
  );

  // Table columns
  const columns = useMemo(
    () => [
      {
        accessorKey: "proudctImg",
        header: t("Image") || "Image",
        cell: ({ row }) => (
          <div className="flex items-center justify-center">
            {row.original.proudctImg ? (
              <img
                src={row.original.proudctImg}
                alt={row.original.name}
                className="w-16 h-16 object-cover rounded-lg"
                style={{ border: `1px solid ${theme.colors.border}` }}
              />
            ) : (
              <div
                className="w-16 h-16 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: theme.colors.border }}
              >
                <span style={{ color: theme.colors.textSecondary }}>N/A</span>
              </div>
            )}
          </div>
        ),
      },
      {
        accessorKey: "name",
        header: t("Name") || "Name",
        cell: ({ row }) => (
          <div>
            <p className="font-medium" style={{ color: theme.colors.text }}>
              {row.original.name}
            </p>
            {row.original.description && (
              <p
                className="text-sm truncate max-w-xs"
                style={{ color: theme.colors.textSecondary }}
              >
                {row.original.description}
              </p>
            )}
          </div>
        ),
      },
      {
        accessorKey: "price",
        header: t("Price") || "Price",
        cell: ({ row }) => (
          <span
            className="font-semibold"
            style={{ color: theme.colors.primary }}
          >
            ${parseFloat(row.original.price).toFixed(2)}
          </span>
        ),
      },
      {
        accessorKey: "stockQuantity",
        header: t("Stock") || "Stock",
        cell: ({ row }) => (
          <span
            className="px-2 py-1 rounded-full text-sm"
            style={{
              backgroundColor:
                row.original.stockQuantity > 0
                  ? theme.colors.successLight
                  : theme.colors.errorLight,
              color:
                row.original.stockQuantity > 0
                  ? theme.colors.success
                  : theme.colors.error,
            }}
          >
            {row.original.stockQuantity}
          </span>
        ),
      },
      {
        accessorKey: "category",
        header: t("Category") || "Category",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            {row.original.category?.catImg && (
              <img
                src={row.original.category.catImg}
                alt={row.original.category.name}
                className="w-8 h-8 object-cover rounded"
              />
            )}
            <span style={{ color: theme.colors.text }}>
              {row.original.category?.name || "N/A"}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: t("Created At") || "Created At",
        cell: ({ row }) => (
          <span style={{ color: theme.colors.textSecondary }}>
            {new Date(row.original.createdAt).toLocaleDateString()}
          </span>
        ),
      },
      {
        id: "actions",
        header: t("Actions") || "Actions",
        cell: ({ row }) => (
          <div className="flex gap-2 justify-center">
            <button
              onClick={(e) => handleToggleFavourite(row.original.id, e)}
              className="p-2 rounded-lg transition-colors"
              style={{
                color: row.original.isLiked
                  ? theme.colors.error
                  : theme.colors.textSecondary,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = theme.colors.errorLight;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
              title={row.original.isLiked ? t("Unlike") : t("Like")}
            >
              <Heart
                size={18}
                fill={row.original.isLiked ? "currentColor" : "none"}
              />
            </button>
            <button
              onClick={() => handleEdit(row.original)}
              className="p-2 rounded-lg transition-colors"
              style={{ color: theme.colors.primary }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  theme.colors.primaryLight;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
              title={t("Edit") || "Edit"}
            >
              <Edit size={18} />
            </button>
            <button
              onClick={() => handleDeleteClick(row.original)}
              className="p-2 rounded-lg transition-colors"
              style={{ color: theme.colors.error }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = theme.colors.errorLight;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
              title={t("Delete") || "Delete"}
            >
              <Trash2 size={18} />
            </button>
          </div>
        ),
      },
    ],
    [theme, t, handleToggleFavourite],
  );

  // Table instance
  const table = useReactTable({
    data: data?.data || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: data?.pagination?.totalPages || 0,
  });

  // Handlers
  const handleEdit = useCallback((product) => {
    setSelectedProduct(product);
    setIsUpdateModalOpen(true);
  }, []);

  const handleDeleteClick = useCallback((product) => {
    setSelectedProduct(product);
    setIsDeleteModalOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (selectedProduct) {
      try {
        await deleteMutation.mutateAsync(selectedProduct.id);
        setIsDeleteModalOpen(false);
        setSelectedProduct(null);
      } catch (error) {
        console.error("Delete failed:", error);
      }
    }
  }, [selectedProduct, deleteMutation]);

  const handleSearchChange = useCallback((e) => {
    setSearch(e.target.value);
  }, []);

  const handleCategoryFilterChange = useCallback((categoryId) => {
    setCategoryFilter(categoryId);
    setPage(1);
    setShowCategoryFilter(false);
  }, []);

  // Loading state
  if (isLoading) {
    return (
      <DataLoader message={t("Loading Products") || "Loading products..."} />
    );
  }

  // Error state
  if (error) {
    throw error;
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold" style={{ color: theme.colors.text }}>
          {t("Products") || "Products"}
        </h1>
        <div className="flex gap-3">
          {/* Bulk Upload Button */}
          <button
            onClick={() => setIsBulkCreateModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
            style={{
              backgroundColor: theme.colors.success,
              color: "white",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = "0.9";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = "1";
            }}
          >
            <Upload size={20} />
            {t("Bulk Upload") || "Bulk Upload"}
          </button>

          {/* Create Product Button */}
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-colors"
            style={{ backgroundColor: theme.colors.primary }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme.colors.primaryHover;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = theme.colors.primary;
            }}
          >
            <Plus size={20} />
            {t("Create Product") || "Create Product"}
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="mb-6 flex gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search
            size={20}
            className="absolute left-3 top-1/2 transform -translate-y-1/2"
            style={{ color: theme.colors.textSecondary }}
          />
          <input
            type="text"
            placeholder={t("Search products...") || "Search products..."}
            value={search}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2 rounded-lg outline-none transition-colors"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${theme.colors.border}`,
              color: theme.colors.text,
            }}
          />
          {search.length > 0 && search.length < 2 && (
            <span
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs"
              style={{ color: theme.colors.textSecondary }}
            >
              {t("Min 2 characters") || "Min 2 characters"}
            </span>
          )}
        </div>

        {/* Category Filter */}
        <div className="relative">
          <button
            onClick={() => setShowCategoryFilter(!showCategoryFilter)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
            style={{
              backgroundColor: categoryFilter
                ? theme.colors.primary
                : theme.colors.surface,
              border: `1px solid ${theme.colors.border}`,
              color: categoryFilter ? "white" : theme.colors.text,
            }}
          >
            <Filter size={18} />
            {categoryFilter
              ? categoriesData?.data?.find((c) => c.id === categoryFilter)?.name
              : t("All Categories") || "All Categories"}
          </button>

          {showCategoryFilter && (
            <div
              className="absolute z-10 mt-1 rounded-lg shadow-lg max-h-60 overflow-y-auto min-w-[200px]"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
              }}
            >
              <button
                onClick={() => handleCategoryFilterChange("")}
                className="w-full px-4 py-2 text-left transition-colors"
                style={{
                  color: theme.colors.text,
                  backgroundColor: !categoryFilter
                    ? theme.colors.primaryLight
                    : "transparent",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor =
                    theme.colors.background;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = !categoryFilter
                    ? theme.colors.primaryLight
                    : "transparent";
                }}
              >
                {t("All Categories") || "All Categories"}
              </button>
              {categoriesData?.data?.map((category) => (
                <button
                  key={category.id}
                  onClick={() => handleCategoryFilterChange(category.id)}
                  className="w-full px-4 py-2 text-left transition-colors flex items-center gap-2"
                  style={{
                    color: theme.colors.text,
                    backgroundColor:
                      categoryFilter === category.id
                        ? theme.colors.primaryLight
                        : "transparent",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor =
                      theme.colors.background;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor =
                      categoryFilter === category.id
                        ? theme.colors.primaryLight
                        : "transparent";
                  }}
                >
                  {category.catImg && (
                    <img
                      src={category.catImg}
                      alt={category.name}
                      className="w-6 h-6 object-cover rounded"
                    />
                  )}
                  <span>{category.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div
        className="rounded-lg overflow-hidden mb-6"
        style={{
          backgroundColor: theme.colors.surface,
          border: `1px solid ${theme.colors.border}`,
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  style={{ backgroundColor: theme.colors.background }}
                >
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-6 py-3 text-left text-sm font-semibold"
                      style={{ color: theme.colors.text }}
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="text-center py-8"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    {t("No data available") || "No data available"}
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors"
                    style={{ borderTop: `1px solid ${theme.colors.border}` }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor =
                        theme.colors.background;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-6 py-4">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {data?.pagination && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p style={{ color: theme.colors.textSecondary }}>
            {t("Showing") || "Showing"} {data.pagination.page} {t("of") || "of"}{" "}
            {data.pagination.totalPages} {t("pages") || "pages"} (
            {data.pagination.total} {t("total") || "total"})
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={page === 1}
              className="flex items-center gap-1 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
                color: theme.colors.text,
              }}
            >
              <ChevronLeft size={18} />
              {t("Previous") || "Previous"}
            </button>
            <button
              onClick={() => setPage((prev) => prev + 1)}
              disabled={page >= data.pagination.totalPages}
              className="flex items-center gap-1 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
                color: theme.colors.text,
              }}
            >
              {t("Next") || "Next"}
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <CreateProduct
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
      <BulkCreateProducts
        isOpen={isBulkCreateModalOpen}
        onClose={() => setIsBulkCreateModalOpen(false)}
      />
      <UpdateProduct
        isOpen={isUpdateModalOpen}
        onClose={() => {
          setIsUpdateModalOpen(false);
          setSelectedProduct(null);
        }}
        product={selectedProduct}
      />
      <DeleteProduct
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedProduct(null);
        }}
        onConfirm={handleDeleteConfirm}
        product={selectedProduct}
      />
    </div>
  );
}

// Main Export with Error Boundary and Suspense
export default function Products() {
  return (
    <ApiErrorBoundary>
      <Suspense fallback={<ComponentLoader />}>
        <ProductsContent />
      </Suspense>
    </ApiErrorBoundary>
  );
}
