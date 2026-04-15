import { Suspense, useState, useMemo, useCallback, useEffect } from "react";
import {
  Search,
  Plus,
  Trash2,
  Edit,
  ChevronLeft,
  ChevronRight,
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
import Create from "../components/Create";
import Update from "../components/Update";
import DeleteModal from "../components/Delete";

// React-Query && Context
import {
  useGetCategories,
  useDeleteCategory,
} from "../../../store/category/category.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";

// Main Categories Component
function CategoriesContent() {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // State
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search.length >= 2 || search.length === 0) {
        setDebouncedSearch(search);
        setPage(1); // Reset to first page on search
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  // Queries
  const { data, isLoading, error } = useGetCategories(
    page,
    limit,
    debouncedSearch,
  );
  const deleteMutation = useDeleteCategory();

  // Table columns
  const columns = useMemo(
    () => [
      {
        accessorKey: "id",
        header: t("ID") || "ID",
        cell: ({ row }) => (
          <span
            className="font-mono text-sm"
            style={{ color: theme.colors.textSecondary }}
          >
            {row.original.id}
          </span>
        ),
      },
      {
        accessorKey: "catImg",
        header: t("Image") || "Image",
        cell: ({ row }) => (
          <div className="flex items-center justify-center">
            {row.original.catImg ? (
              <img
                src={row.original.catImg}
                alt={row.original.name}
                className="w-12 h-12 object-cover rounded-lg"
                style={{ border: `1px solid ${theme.colors.border}` }}
              />
            ) : (
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center"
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
          <span style={{ color: theme.colors.text }}>{row.original.name}</span>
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
        accessorKey: "updatedAt",
        header: t("Updated At") || "Updated At",
        cell: ({ row }) => (
          <span style={{ color: theme.colors.textSecondary }}>
            {new Date(row.original.updatedAt).toLocaleDateString()}
          </span>
        ),
      },
      {
        id: "actions",
        header: t("Actions") || "Actions",
        cell: ({ row }) => (
          <div className="flex gap-2 justify-center">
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
    [theme, t],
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
  const handleEdit = useCallback((category) => {
    setSelectedCategory(category);
    setIsUpdateModalOpen(true);
  }, []);

  const handleDeleteClick = useCallback((category) => {
    setSelectedCategory(category);
    setIsDeleteModalOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (selectedCategory) {
      try {
        await deleteMutation.mutateAsync(selectedCategory.id);
        setIsDeleteModalOpen(false);
        setSelectedCategory(null);
      } catch (error) {
        console.error("Delete failed:", error);
      }
    }
  }, [selectedCategory, deleteMutation]);

  const handleSearchChange = useCallback((e) => {
    setSearch(e.target.value);
  }, []);

  // Loading state
  if (isLoading) {
    return (
      <DataLoader
        message={t("Loading Categories") || "Loading categories..."}
      />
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
          {t("Categories") || "Categories"}
        </h1>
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
          {t("Create Category") || "Create Category"}
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search
            size={20}
            className="absolute left-3 top-1/2 transform -translate-y-1/2"
            style={{ color: theme.colors.textSecondary }}
          />
          <input
            type="text"
            placeholder={t("Search categories...") || "Search categories..."}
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
      <Create
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
      <Update
        isOpen={isUpdateModalOpen}
        onClose={() => {
          setIsUpdateModalOpen(false);
          setSelectedCategory(null);
        }}
        category={selectedCategory}
      />
      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedCategory(null);
        }}
        onConfirm={handleDeleteConfirm}
        categoryName={selectedCategory?.name}
        theme={theme}
        t={t}
      />
    </div>
  );
}

// Main Export with Error Boundary and Suspense
export default function Categories() {
  return (
    <ApiErrorBoundary>
      <Suspense fallback={<ComponentLoader />}>
        <CategoriesContent />
      </Suspense>
    </ApiErrorBoundary>
  );
}
