// Smart action buttons — Logic is now driven by two arrays:
// CONFIRMABLE = ["PENDING", "PAID"] → shows the ✅ confirm button
// CANCELLABLE = ["RESERVED", "PENDING", "PAID"] → shows the ❌ cancel button
// CONFIRMED / CANCELLED / FINISHED → shows a — (no actions)

import { Suspense, useState, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  CreditCard,
  BadgeCheck,
  Ban,
  Hourglass,
  CircleDollarSign,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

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
import Modal from "../../../components/global/Modal";

// React-Query && Context
import {
  useGetAllOrders,
  useUpdateOrderStatus,
} from "../../../store/order/order.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "react-hot-toast";

// ─── Status Config ────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  RESERVED: {
    bg: "#EFF6FF",
    text: "#1D4ED8",
    border: "#BFDBFE",
    icon: Clock,
    label: "Reserved",
  },
  PENDING: {
    bg: "#FFFBEB",
    text: "#B45309",
    border: "#FDE68A",
    icon: Hourglass,
    label: "Pending",
  },
  PAID: {
    bg: "#ECFDF5",
    text: "#065F46",
    border: "#6EE7B7",
    icon: CircleDollarSign,
    label: "Paid",
  },
  CONFIRMED: {
    bg: "#F0FDF4",
    text: "#15803D",
    border: "#86EFAC",
    icon: BadgeCheck,
    label: "Confirmed",
  },
  CANCELLED: {
    bg: "#FFF1F2",
    text: "#BE123C",
    border: "#FECDD3",
    icon: Ban,
    label: "Cancelled",
  },
  FINISHED: {
    bg: "#F5F3FF",
    text: "#6D28D9",
    border: "#DDD6FE",
    icon: CheckCircle,
    label: "Finished",
  },
};

const ALL_STATUSES = [
  "RESERVED",
  "PENDING",
  "PAID",
  "CONFIRMED",
  "CANCELLED",
  "FINISHED",
];

// Statuses that can be transitioned to CONFIRMED or CANCELLED by admin/cashier
const CONFIRMABLE = ["PENDING", "PAID"];
const CANCELLABLE = ["RESERVED", "PENDING", "PAID"];

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;
  const Icon = cfg.icon;
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold"
      style={{
        backgroundColor: cfg.bg,
        color: cfg.text,
        border: `1px solid ${cfg.border}`,
      }}
    >
      <Icon size={11} />
      {cfg.label}
    </span>
  );
}

// ─── Main Orders Component ────────────────────────────────────────────────────
function OrdersContent() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const updateOrderStatus = useUpdateOrderStatus();

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [statusFilter, setStatusFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [actionType, setActionType] = useState("");

  const { data, isLoading, error } = useGetAllOrders(page, limit, statusFilter);

  const handleStatusUpdateClick = (order, newStatus) => {
    setSelectedOrder(order);
    setActionType(newStatus);
    setShowConfirmModal(true);
  };

  const confirmStatusUpdate = async () => {
    try {
      await updateOrderStatus.mutateAsync({
        orderId: selectedOrder.id,
        status: actionType,
      });
      toast.success(
        `${t("Order status updated to") || "Order status updated to"} ${actionType}`,
      );
      setShowConfirmModal(false);
      setSelectedOrder(null);
      setActionType("");
    } catch (error) {
      toast.error(t("Failed to update order") || "Failed to update order");
    }
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: "id",
        header: t("Order ID") || "Order ID",
        cell: ({ row }) => (
          <p
            className="font-mono font-semibold text-xs"
            style={{ color: theme.colors.primary }}
          >
            #{row.original.id.slice(0, 8).toUpperCase()}
          </p>
        ),
      },
      {
        accessorKey: "user",
        header: t("Customer") || "Customer",
        cell: ({ row }) => (
          <div>
            <p
              className="font-semibold text-sm"
              style={{ color: theme.colors.text }}
            >
              {row.original.userName || row.original.user?.username || "N/A"}
            </p>
            <p
              className="text-xs mt-0.5"
              style={{ color: theme.colors.textSecondary }}
            >
              {row.original.userPhone || row.original.user?.phone || "—"}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "paymentMethod",
        header: t("Payment") || "Payment",
        cell: ({ row }) => {
          const pm = row.original.paymentMethod;
          if (!pm) {
            return (
              <span
                className="text-xs italic"
                style={{ color: theme.colors.textMuted }}
              >
                {t("Not set") || "Not set"}
              </span>
            );
          }
          const colors = {
            VODAFONE_CASH: "#e4002b",
            ORANGE_CASH: "#ff6600",
            ETISALAT_CASH: "#007a3d",
            INSTAPAY: "#5c2d91",
            OTHER: "#6b7280",
          };
          const color = colors[pm.type] || "#6b7280";
          return (
            <div className="flex items-center gap-1.5">
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: color, fontSize: "9px" }}
              >
                {pm.name.charAt(0)}
              </span>
              <div>
                <p
                  className="text-xs font-semibold"
                  style={{ color: theme.colors.text }}
                >
                  {pm.name}
                </p>
                {pm.accountNumber && (
                  <p
                    className="text-xs"
                    style={{ color: theme.colors.textMuted }}
                  >
                    {pm.accountNumber}
                  </p>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "items",
        header: t("Items") || "Items",
        cell: ({ row }) => (
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium"
            style={{
              backgroundColor: theme.colors.background,
              color: theme.colors.textSecondary,
              border: `1px solid ${theme.colors.border}`,
            }}
          >
            {row.original.orderItems?.length || 0} {t("items") || "items"}
          </span>
        ),
      },
      {
        accessorKey: "totalPrice",
        header: t("Total") || "Total",
        cell: ({ row }) => (
          <p
            className="font-bold text-sm"
            style={{ color: theme.colors.success }}
          >
            {parseFloat(row.original.totalPrice).toFixed(2)}{" "}
            <span
              className="text-xs font-normal"
              style={{ color: theme.colors.textMuted }}
            >
              EGP
            </span>
          </p>
        ),
      },
      {
        accessorKey: "status",
        header: t("Status") || "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        accessorKey: "createdAt",
        header: t("Date") || "Date",
        cell: ({ row }) => (
          <div>
            <p
              className="text-xs font-medium"
              style={{ color: theme.colors.text }}
            >
              {new Date(row.original.createdAt).toLocaleDateString()}
            </p>
            <p className="text-xs" style={{ color: theme.colors.textMuted }}>
              {new Date(row.original.createdAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        ),
      },
      {
        id: "actions",
        header: t("Actions") || "Actions",
        cell: ({ row }) => {
          const status = row.original.status;
          return (
            <div className="flex gap-1 items-center justify-center">
              {/* View */}
              <button
                onClick={() => navigate(`/orders/${row.original.id}`)}
                className="p-1.5 rounded-lg transition-all"
                style={{ color: theme.colors.primary }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    theme.colors.primaryLight)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = "transparent")
                }
                title={t("View Details") || "View Details"}
              >
                <Eye size={16} />
              </button>

              {/* Confirm → CONFIRMED */}
              {CONFIRMABLE.includes(status) && (
                <button
                  onClick={() =>
                    handleStatusUpdateClick(row.original, "CONFIRMED")
                  }
                  disabled={updateOrderStatus.isLoading}
                  className="p-1.5 rounded-lg transition-all disabled:opacity-50"
                  style={{ color: "#15803D" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "#F0FDF4")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "transparent")
                  }
                  title={t("Confirm Order") || "Confirm Order"}
                >
                  <CheckCircle size={16} />
                </button>
              )}

              {/* Cancel */}
              {CANCELLABLE.includes(status) && (
                <button
                  onClick={() =>
                    handleStatusUpdateClick(row.original, "CANCELLED")
                  }
                  disabled={updateOrderStatus.isLoading}
                  className="p-1.5 rounded-lg transition-all disabled:opacity-50"
                  style={{ color: theme.colors.error }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor =
                      theme.colors.errorLight)
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "transparent")
                  }
                  title={t("Cancel Order") || "Cancel Order"}
                >
                  <XCircle size={16} />
                </button>
              )}

              {/* No actions for CONFIRMED / CANCELLED / FINISHED */}
              {["CONFIRMED", "CANCELLED", "FINISHED"].includes(status) && (
                <span
                  className="text-xs px-2"
                  style={{ color: theme.colors.textMuted }}
                >
                  —
                </span>
              )}
            </div>
          );
        },
      },
    ],
    [theme, t, updateOrderStatus.isLoading],
  );

  const table = useReactTable({
    data: data?.data || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: data?.pagination?.totalPages || 0,
  });

  if (isLoading)
    return <DataLoader message={t("Loading Orders") || "Loading orders..."} />;
  if (error) throw error;

  return (
    <div className="p-3 sm:p-4 lg:p-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1
            className="text-2xl font-bold"
            style={{ color: theme.colors.text }}
          >
            {t("Orders Management") || "Orders Management"}
          </h1>
          <p
            className="text-sm mt-0.5"
            style={{ color: theme.colors.textSecondary }}
          >
            {data?.pagination?.total ?? 0} {t("total orders") || "total orders"}
          </p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-sm font-medium"
          style={{
            backgroundColor: showFilters
              ? theme.colors.primaryLight
              : theme.colors.surface,
            border: `1px solid ${showFilters ? theme.colors.primary : theme.colors.border}`,
            color: showFilters ? theme.colors.primary : theme.colors.text,
          }}
        >
          <Filter size={15} />
          {t("Filters") || "Filters"}
        </button>
      </div>

      {/* Status summary pills */}
      <div className="flex flex-wrap gap-2 mb-5">
        <button
          onClick={() => {
            setStatusFilter("");
            setPage(1);
          }}
          className="px-3 py-1 rounded-full text-xs font-semibold transition-all"
          style={{
            backgroundColor:
              statusFilter === "" ? theme.colors.primary : theme.colors.surface,
            color: statusFilter === "" ? "#fff" : theme.colors.textSecondary,
            border: `1px solid ${statusFilter === "" ? theme.colors.primary : theme.colors.border}`,
          }}
        >
          {t("All") || "All"}
        </button>
        {ALL_STATUSES.map((s) => {
          const cfg = STATUS_CONFIG[s];
          const isActive = statusFilter === s;
          return (
            <button
              key={s}
              onClick={() => {
                setStatusFilter(s);
                setPage(1);
              }}
              className="px-3 py-1 rounded-full text-xs font-semibold transition-all"
              style={{
                backgroundColor: isActive ? cfg.bg : theme.colors.surface,
                color: isActive ? cfg.text : theme.colors.textSecondary,
                border: `1px solid ${isActive ? cfg.border : theme.colors.border}`,
              }}
            >
              {cfg.label}
            </button>
          );
        })}
      </div>

      {/* Filters Section */}
      {showFilters && (
        <div
          className="p-4 rounded-xl mb-5"
          style={{
            backgroundColor: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label
                className="block text-xs font-semibold mb-1.5"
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
                className="w-full px-3 py-2 text-sm rounded-lg outline-none"
                style={{
                  backgroundColor: theme.colors.background,
                  border: `1px solid ${theme.colors.border}`,
                  color: theme.colors.text,
                }}
              >
                <option value="">{t("All Statuses") || "All Statuses"}</option>
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_CONFIG[s].label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end mt-3">
            <button
              onClick={() => {
                setStatusFilter("");
                setPage(1);
              }}
              className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
              style={{
                backgroundColor: theme.colors.errorLight,
                color: theme.colors.error,
              }}
            >
              {t("Clear Filters") || "Clear Filters"}
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div
        className="rounded-xl overflow-hidden mb-5"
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
                      className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                      style={{
                        color: theme.colors.textSecondary,
                        borderBottom: `1px solid ${theme.colors.border}`,
                      }}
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
                    className="text-center py-16 text-sm"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <CreditCard
                        size={32}
                        style={{ color: theme.colors.border }}
                      />
                      <p>{t("No orders found") || "No orders found"}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row, idx) => (
                  <tr
                    key={row.id}
                    className="transition-colors"
                    style={{
                      borderTop: `1px solid ${theme.colors.border}`,
                      backgroundColor:
                        idx % 2 === 0
                          ? "transparent"
                          : `${theme.colors.background}60`,
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = `${theme.colors.primary}08`)
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        idx % 2 === 0
                          ? "transparent"
                          : `${theme.colors.background}60`)
                    }
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3 text-sm">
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
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs" style={{ color: theme.colors.textSecondary }}>
            {t("Page") || "Page"} <strong>{data.pagination.page}</strong>{" "}
            {t("of") || "of"} <strong>{data.pagination.totalPages}</strong> —{" "}
            {data.pagination.total} {t("total") || "total"}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed font-medium"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
                color: theme.colors.text,
              }}
            >
              <ChevronLeft size={14} />
              {t("Previous") || "Previous"}
            </button>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= data.pagination.totalPages}
              className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed font-medium"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
                color: theme.colors.text,
              }}
            >
              {t("Next") || "Next"}
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => {
          setShowConfirmModal(false);
          setSelectedOrder(null);
          setActionType("");
        }}
        title={
          actionType === "CONFIRMED"
            ? t("Confirm Order") || "Confirm Order"
            : t("Cancel Order") || "Cancel Order"
        }
        size="md"
      >
        <div className="space-y-4">
          {/* Icon header */}
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
              style={{
                backgroundColor:
                  actionType === "CONFIRMED" ? "#F0FDF4" : "#FFF1F2",
              }}
            >
              {actionType === "CONFIRMED" ? (
                <CheckCircle size={20} color="#15803D" />
              ) : (
                <XCircle size={20} color="#BE123C" />
              )}
            </div>
            <p className="text-sm" style={{ color: theme.colors.text }}>
              {actionType === "CONFIRMED"
                ? t(
                    "Are you sure you want to confirm this order? Stock will be reduced.",
                  ) ||
                  "Are you sure you want to confirm this order? Stock will be reduced."
                : t(
                    "Are you sure you want to cancel this order? This action cannot be undone.",
                  ) ||
                  "Are you sure you want to cancel this order? This action cannot be undone."}
            </p>
          </div>

          {selectedOrder && (
            <div
              className="p-3 rounded-lg space-y-2"
              style={{
                backgroundColor: theme.colors.background,
                border: `1px solid ${theme.colors.border}`,
              }}
            >
              <div className="flex justify-between text-xs">
                <span style={{ color: theme.colors.textSecondary }}>
                  {t("Order ID") || "Order ID"}
                </span>
                <span
                  className="font-mono font-bold"
                  style={{ color: theme.colors.text }}
                >
                  #{selectedOrder.id.slice(0, 8).toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span style={{ color: theme.colors.textSecondary }}>
                  {t("Customer") || "Customer"}
                </span>
                <span
                  className="font-semibold"
                  style={{ color: theme.colors.text }}
                >
                  {selectedOrder.userName ||
                    selectedOrder.user?.username ||
                    "—"}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span style={{ color: theme.colors.textSecondary }}>
                  {t("Total") || "Total"}
                </span>
                <span
                  className="font-bold"
                  style={{ color: theme.colors.success }}
                >
                  {parseFloat(selectedOrder.totalPrice).toFixed(2)} EGP
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span style={{ color: theme.colors.textSecondary }}>
                  {t("Current Status") || "Current Status"}
                </span>
                <StatusBadge status={selectedOrder.status} />
              </div>
            </div>
          )}

          <div className="flex gap-3 justify-end pt-1">
            <button
              onClick={() => {
                setShowConfirmModal(false);
                setSelectedOrder(null);
                setActionType("");
              }}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
                color: theme.colors.text,
              }}
            >
              {t("Dismiss") || "Dismiss"}
            </button>
            <button
              onClick={confirmStatusUpdate}
              disabled={updateOrderStatus.isLoading}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all disabled:opacity-50"
              style={{
                backgroundColor:
                  actionType === "CONFIRMED" ? "#15803D" : "#BE123C",
              }}
            >
              {updateOrderStatus.isLoading
                ? t("Processing...") || "Processing..."
                : actionType === "CONFIRMED"
                  ? t("Yes, Confirm") || "Yes, Confirm"
                  : t("Yes, Cancel") || "Yes, Cancel"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function Orders() {
  return (
    <ApiErrorBoundary>
      <Suspense fallback={<ComponentLoader />}>
        <OrdersContent />
      </Suspense>
    </ApiErrorBoundary>
  );
}
