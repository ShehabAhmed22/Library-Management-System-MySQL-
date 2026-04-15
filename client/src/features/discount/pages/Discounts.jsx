import { Suspense, useState, useMemo, useCallback } from "react";
import {
  Plus,
  Trash2,
  Edit,
  ChevronLeft,
  ChevronRight,
  Filter,
  Clock,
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
  useGetDiscounts,
  useDeleteDiscount,
} from "../../../store/discount/discount.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";

// ✅ Helper: format date + time
const formatDateTime = (dateStr) => {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  return {
    date: date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
    time: date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
  };
};

// Main Discounts Component
function DiscountsContent() {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // State
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedDiscount, setSelectedDiscount] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  // Queries
  const { data, isLoading, error } = useGetDiscounts(
    page,
    limit,
    statusFilter,
    typeFilter,
  );
  const deleteMutation = useDeleteDiscount();

  // Helper function to format discount type badge
  const getTypeBadge = (type) => {
    const colors = {
      PERCENTAGE: { bg: theme.colors.primaryLight, text: theme.colors.primary },
      AMOUNT: { bg: theme.colors.successLight, text: theme.colors.success },
    };
    return colors[type] || colors.PERCENTAGE;
  };

  // Helper function to format status badge
  const getStatusBadge = (status) => {
    const colors = {
      ACTIVE: { bg: theme.colors.successLight, text: theme.colors.success },
      INACTIVE: { bg: theme.colors.warningLight, text: theme.colors.warning },
      EXPIRED: { bg: theme.colors.errorLight, text: theme.colors.error },
    };
    return colors[status] || colors.INACTIVE;
  };

  // Table columns
  const columns = useMemo(
    () => [
      {
        accessorKey: "product",
        header: t("Product") || "Product",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            {row.original.product?.proudctImg ? (
              <img
                src={row.original.product.proudctImg}
                alt={row.original.product.name}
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
            <div>
              <p className="font-medium" style={{ color: theme.colors.text }}>
                {row.original.product?.name || "N/A"}
              </p>
              <p
                className="text-sm"
                style={{ color: theme.colors.textSecondary }}
              >
                {row.original.product?.category?.name || "N/A"}
              </p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "type",
        header: t("Type") || "Type",
        cell: ({ row }) => {
          const typeColors = getTypeBadge(row.original.type);
          return (
            <span
              className="px-3 py-1 rounded-full text-xs font-semibold"
              style={{
                backgroundColor: typeColors.bg,
                color: typeColors.text,
              }}
            >
              {row.original.type}
            </span>
          );
        },
      },
      {
        accessorKey: "value",
        header: t("Discount") || "Discount",
        cell: ({ row }) => (
          <span
            className="font-semibold"
            style={{ color: theme.colors.primary }}
          >
            {row.original.type === "PERCENTAGE"
              ? `${row.original.value}%`
              : `$${parseFloat(row.original.value).toFixed(2)}`}
          </span>
        ),
      },
      {
        accessorKey: "prices",
        header: t("Prices") || "Prices",
        cell: ({ row }) => (
          <div className="space-y-1">
            <p
              className="text-sm line-through"
              style={{ color: theme.colors.textSecondary }}
            >
              ${parseFloat(row.original.originalPrice).toFixed(2)}
            </p>
            <p
              className="font-semibold"
              style={{ color: theme.colors.success }}
            >
              ${parseFloat(row.original.finalPrice).toFixed(2)}
            </p>
            <p className="text-xs" style={{ color: theme.colors.primary }}>
              Save ${parseFloat(row.original.savedAmount).toFixed(2)}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: t("Status") || "Status",
        cell: ({ row }) => {
          const statusColors = getStatusBadge(row.original.status);
          return (
            <span
              className="px-3 py-1 rounded-full text-xs font-semibold"
              style={{
                backgroundColor: statusColors.bg,
                color: statusColors.text,
              }}
            >
              {row.original.status}
            </span>
          );
        },
      },
      {
        // ✅ UPDATED: Period column now shows date + time
        accessorKey: "dates",
        header: t("Period") || "Period",
        cell: ({ row }) => {
          const start = formatDateTime(row.original.startDate);
          const end = formatDateTime(row.original.endDate);

          return (
            <div className="space-y-2 text-sm">
              {start ? (
                <div>
                  <p
                    className="font-medium text-xs mb-0.5"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    {t("From") || "From"}:
                  </p>
                  <p style={{ color: theme.colors.text }}>{start.date}</p>
                  <p
                    className="flex items-center gap-1 text-xs"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    <Clock size={11} />
                    {start.time}
                  </p>
                </div>
              ) : null}

              {end ? (
                <div>
                  <p
                    className="font-medium text-xs mb-0.5"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    {t("To") || "To"}:
                  </p>
                  <p style={{ color: theme.colors.text }}>{end.date}</p>
                  <p
                    className="flex items-center gap-1 text-xs"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    <Clock size={11} />
                    {end.time}
                  </p>
                </div>
              ) : (
                <p
                  className="italic text-xs"
                  style={{ color: theme.colors.textSecondary }}
                >
                  {t("No end date") || "No end date"}
                </p>
              )}
            </div>
          );
        },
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
  const handleEdit = useCallback((discount) => {
    setSelectedDiscount(discount);
    setIsUpdateModalOpen(true);
  }, []);

  const handleDeleteClick = useCallback((discount) => {
    setSelectedDiscount(discount);
    setIsDeleteModalOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (selectedDiscount) {
      try {
        await deleteMutation.mutateAsync(selectedDiscount.id);
        setIsDeleteModalOpen(false);
        setSelectedDiscount(null);
      } catch (error) {
        console.error("Delete failed:", error);
      }
    }
  }, [selectedDiscount, deleteMutation]);

  const handleClearFilters = () => {
    setStatusFilter("");
    setTypeFilter("");
    setPage(1);
  };

  // Loading state
  if (isLoading) {
    return (
      <DataLoader message={t("Loading Discounts") || "Loading discounts..."} />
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
          {t("Discounts") || "Discounts"}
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
          {t("Create Discount") || "Create Discount"}
        </button>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg mb-4 transition-colors"
          style={{
            backgroundColor: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
            color: theme.colors.text,
          }}
        >
          <Filter size={18} />
          {showFilters ? t("Hide Filters") : t("Show Filters")}
        </button>

        {showFilters && (
          <div
            className="p-4 rounded-lg space-y-4"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${theme.colors.border}`,
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Status Filter */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: theme.colors.text }}
                >
                  {t("Status") || "Status"}
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
                  style={{
                    backgroundColor: theme.colors.background,
                    border: `1px solid ${theme.colors.border}`,
                    color: theme.colors.text,
                  }}
                >
                  <option value="">
                    {t("All Statuses") || "All Statuses"}
                  </option>
                  <option value="ACTIVE">{t("Active") || "Active"}</option>
                  <option value="INACTIVE">
                    {t("Inactive") || "Inactive"}
                  </option>
                  <option value="EXPIRED">{t("Expired") || "Expired"}</option>
                </select>
              </div>

              {/* Type Filter */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: theme.colors.text }}
                >
                  {t("Type") || "Type"}
                </label>
                <select
                  value={typeFilter}
                  onChange={(e) => {
                    setTypeFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
                  style={{
                    backgroundColor: theme.colors.background,
                    border: `1px solid ${theme.colors.border}`,
                    color: theme.colors.text,
                  }}
                >
                  <option value="">{t("All Types") || "All Types"}</option>
                  <option value="PERCENTAGE">
                    {t("Percentage") || "Percentage"}
                  </option>
                  <option value="AMOUNT">{t("Amount") || "Amount"}</option>
                </select>
              </div>

              {/* Clear Filters Button */}
              <div className="flex items-end">
                <button
                  onClick={handleClearFilters}
                  className="w-full px-4 py-2 rounded-lg transition-colors"
                  style={{
                    backgroundColor: theme.colors.error,
                    color: "white",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = "0.9";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = "1";
                  }}
                >
                  {t("Clear Filters") || "Clear Filters"}
                </button>
              </div>
            </div>
          </div>
        )}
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
                    {t("No discounts available") || "No discounts available"}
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
          setSelectedDiscount(null);
        }}
        discount={selectedDiscount}
      />
      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedDiscount(null);
        }}
        onConfirm={handleDeleteConfirm}
        discountInfo={selectedDiscount}
        theme={theme}
        t={t}
      />
    </div>
  );
}

// Main Export with Error Boundary and Suspense
export default function Discounts() {
  return (
    <ApiErrorBoundary>
      <Suspense fallback={<ComponentLoader />}>
        <DiscountsContent />
      </Suspense>
    </ApiErrorBoundary>
  );
}
