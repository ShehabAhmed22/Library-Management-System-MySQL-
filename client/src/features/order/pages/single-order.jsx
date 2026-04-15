import { Suspense } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Printer,
  MapPin,
  User,
  Package,
  CreditCard,
  Clock,
  Hourglass,
  CircleDollarSign,
  BadgeCheck,
  Ban,
  CheckCircle,
  ImageIcon,
  Phone,
} from "lucide-react";

// Components
import { ApiErrorBoundary } from "../../../components/error/ApiErrorBoundary";
import { ComponentLoader } from "../../../components/loading/ComponentLoader";
import { DataLoader } from "../../../components/loading/DataLoader";

// React-Query && Context
import { useGetOrderById } from "../../../store/order/order.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";

// ─── Status Config ────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  RESERVED: {
    bg: "#EFF6FF",
    text: "#1D4ED8",
    border: "#BFDBFE",
    icon: Clock,
    label: "Reserved",
    printBg: "#DBEAFE",
    printText: "#1E40AF",
  },
  PENDING: {
    bg: "#FFFBEB",
    text: "#B45309",
    border: "#FDE68A",
    icon: Hourglass,
    label: "Pending",
    printBg: "#FEF3C7",
    printText: "#92400E",
  },
  PAID: {
    bg: "#ECFDF5",
    text: "#065F46",
    border: "#6EE7B7",
    icon: CircleDollarSign,
    label: "Paid",
    printBg: "#D1FAE5",
    printText: "#065F46",
  },
  CONFIRMED: {
    bg: "#F0FDF4",
    text: "#15803D",
    border: "#86EFAC",
    icon: BadgeCheck,
    label: "Confirmed",
    printBg: "#DCFCE7",
    printText: "#166534",
  },
  CANCELLED: {
    bg: "#FFF1F2",
    text: "#BE123C",
    border: "#FECDD3",
    icon: Ban,
    label: "Cancelled",
    printBg: "#FFE4E6",
    printText: "#9F1239",
  },
  FINISHED: {
    bg: "#F5F3FF",
    text: "#6D28D9",
    border: "#DDD6FE",
    icon: CheckCircle,
    label: "Finished",
    printBg: "#EDE9FE",
    printText: "#5B21B6",
  },
};

const PAYMENT_TYPE_COLORS = {
  VODAFONE_CASH: "#e4002b",
  ORANGE_CASH: "#ff6600",
  ETISALAT_CASH: "#007a3d",
  INSTAPAY: "#5c2d91",
  OTHER: "#6b7280",
};

function StatusBadge({ status, large = false }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${large ? "px-4 py-2 text-sm" : "px-3 py-1 text-xs"}`}
      style={{
        backgroundColor: cfg.bg,
        color: cfg.text,
        border: `1px solid ${cfg.border}`,
      }}
    >
      <Icon size={large ? 15 : 11} />
      {cfg.label}
    </span>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
function SingleOrderContent() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const { orderId } = useParams();
  const navigate = useNavigate();

  const { data: orderRes, isLoading, error } = useGetOrderById(orderId);
  const order = orderRes?.data;

  // ── Print ──────────────────────────────────────────────────────────────────
  const handlePrintOrder = () => {
    if (!order) return;
    const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.PENDING;
    const pm = order.paymentMethod;
    const pmColor = pm ? PAYMENT_TYPE_COLORS[pm.type] || "#6b7280" : "#6b7280";

    const printWindow = window.open("", "_blank");
    const orderHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Order #${order.id.slice(0, 8).toUpperCase()}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: 'Segoe UI', Arial, sans-serif;
            background: #f8f9fa;
            color: #1a1a1a;
            padding: 32px;
            max-width: 860px;
            margin: 0 auto;
          }
          /* ── Header ── */
          .header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            background: #111827;
            color: white;
            border-radius: 12px;
            padding: 24px 28px;
            margin-bottom: 24px;
          }
          .header-left h1 { font-size: 22px; font-weight: 700; letter-spacing: -0.5px; }
          .header-left p  { font-size: 13px; color: #9CA3AF; margin-top: 4px; }
          .header-right { text-align: right; }
          .header-right .date { font-size: 12px; color: #9CA3AF; }
          .status-badge {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 6px 14px;
            border-radius: 999px;
            font-size: 12px;
            font-weight: 700;
            margin-top: 8px;
            background: ${cfg.printBg};
            color: ${cfg.printText};
            border: 1px solid ${cfg.border};
          }
          /* ── Cards Grid ── */
          .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
          .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; margin-bottom: 20px; }
          .card {
            background: white;
            border-radius: 10px;
            padding: 18px 20px;
            border: 1px solid #E5E7EB;
          }
          .card-title {
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: #6B7280;
            margin-bottom: 12px;
            display: flex;
            align-items: center;
            gap: 6px;
          }
          .card-title::before {
            content: '';
            display: inline-block;
            width: 3px;
            height: 12px;
            border-radius: 2px;
            background: #111827;
          }
          .info-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
          .info-label { font-size: 12px; color: #6B7280; }
          .info-value { font-size: 12px; font-weight: 600; color: #111827; text-align: right; max-width: 55%; }
          /* ── Payment Method ── */
          .pm-dot {
            display: inline-block;
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: ${pmColor};
            margin-right: 4px;
          }
          /* ── Items Table ── */
          .items-card { background: white; border-radius: 10px; border: 1px solid #E5E7EB; overflow: hidden; margin-bottom: 20px; }
          .items-card-title { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #6B7280; padding: 16px 20px 0; display: flex; align-items: center; gap: 6px; }
          .items-card-title::before { content: ''; display: inline-block; width: 3px; height: 12px; border-radius: 2px; background: #111827; }
          table { width: 100%; border-collapse: collapse; margin-top: 12px; }
          thead tr { background: #F9FAFB; border-top: 1px solid #E5E7EB; border-bottom: 1px solid #E5E7EB; }
          th { padding: 10px 20px; text-align: left; font-size: 11px; font-weight: 600; color: #374151; text-transform: uppercase; letter-spacing: 0.05em; }
          th:last-child { text-align: right; }
          td { padding: 12px 20px; font-size: 12px; color: #374151; border-bottom: 1px solid #F3F4F6; vertical-align: middle; }
          td:last-child { text-align: right; font-weight: 600; color: #059669; }
          tr:last-child td { border-bottom: none; }
          .product-img { width: 36px; height: 36px; border-radius: 6px; object-fit: cover; margin-right: 10px; vertical-align: middle; border: 1px solid #E5E7EB; }
          .product-name { vertical-align: middle; font-weight: 500; }
          /* ── Totals ── */
          .totals { display: flex; justify-content: flex-end; padding: 0 20px 18px; }
          .totals-box { min-width: 200px; }
          .totals-row { display: flex; justify-content: space-between; padding: 5px 0; font-size: 12px; color: #6B7280; }
          .totals-divider { border: none; border-top: 1px solid #E5E7EB; margin: 6px 0; }
          .totals-grand { display: flex; justify-content: space-between; font-size: 16px; font-weight: 700; color: #059669; padding: 6px 0; }
          /* ── Payment Proof ── */
          .proof-card { background: white; border-radius: 10px; border: 1px solid #E5E7EB; padding: 18px 20px; margin-bottom: 20px; }
          .proof-img { width: 100%; max-height: 280px; object-fit: contain; border-radius: 8px; border: 1px solid #E5E7EB; margin-top: 12px; }
          /* ── Cancellation ── */
          .cancel-card { background: #FFF1F2; border-radius: 10px; border: 1px solid #FECDD3; padding: 16px 20px; margin-bottom: 20px; }
          .cancel-title { font-size: 12px; font-weight: 700; color: #BE123C; margin-bottom: 6px; }
          .cancel-text { font-size: 12px; color: #374151; }
          /* ── Footer ── */
          .footer { text-align: center; margin-top: 28px; padding-top: 16px; border-top: 1px solid #E5E7EB; font-size: 11px; color: #9CA3AF; }
          /* ── Print button ── */
          .no-print { text-align: center; margin-top: 24px; display: flex; gap: 12px; justify-content: center; }
          .btn { padding: 10px 28px; border: none; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; }
          .btn-dark { background: #111827; color: white; }
          .btn-gray { background: #E5E7EB; color: #374151; }
          @media print { .no-print { display: none; } body { background: white; padding: 16px; } }
        </style>
      </head>
      <body>
        <!-- Header -->
        <div class="header">
          <div class="header-left">
            <h1>ORDER DETAILS</h1>
            <p>Order ID: #${order.id.slice(0, 8).toUpperCase()}</p>
          </div>
          <div class="header-right">
            <div class="date">${new Date(order.createdAt).toLocaleDateString()} · ${new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
            <div class="status-badge">${cfg.label}</div>
          </div>
        </div>

        <!-- Info Grid -->
        <div class="grid-${order.paymentMethod ? "3" : "2"}">
          <!-- Customer -->
          <div class="card">
            <div class="card-title">Customer</div>
            <div class="info-row"><span class="info-label">Name</span><span class="info-value">${order.userName || order.user?.username || "N/A"}</span></div>
            ${order.userPhone || order.user?.phone ? `<div class="info-row"><span class="info-label">Phone</span><span class="info-value">${order.userPhone || order.user?.phone}</span></div>` : ""}
            ${order.user?.email ? `<div class="info-row"><span class="info-label">Email</span><span class="info-value" style="font-size:11px">${order.user.email}</span></div>` : ""}
          </div>

          <!-- Delivery -->
          <div class="card">
            <div class="card-title">Delivery Address</div>
            ${
              order.addressName
                ? `<div class="info-row"><span class="info-label">Address</span><span class="info-value">${order.addressName}</span></div>
                 ${order.addressLat && order.addressLng ? `<div class="info-row"><span class="info-label">Coords</span><span class="info-value" style="font-size:10px">${parseFloat(order.addressLat).toFixed(5)}, ${parseFloat(order.addressLng).toFixed(5)}</span></div>` : ""}`
                : `<p style="font-size:12px;color:#9CA3AF;">No address provided</p>`
            }
          </div>

          <!-- Payment Method -->
          ${
            pm
              ? `
          <div class="card">
            <div class="card-title">Payment Method</div>
            <div class="info-row">
              <span class="info-label">Wallet</span>
              <span class="info-value"><span class="pm-dot"></span>${pm.name}</span>
            </div>
            ${pm.accountNumber ? `<div class="info-row"><span class="info-label">Account</span><span class="info-value">${pm.accountNumber}</span></div>` : ""}
            <div class="info-row"><span class="info-label">Type</span><span class="info-value" style="font-size:10px">${pm.type.replace(/_/g, " ")}</span></div>
          </div>`
              : ""
          }
        </div>

        <!-- Cancellation Info -->
        ${
          order.canceledBy
            ? `
        <div class="cancel-card">
          <div class="cancel-title">⚠ Cancellation Information</div>
          <div class="cancel-text">Cancelled by: <strong>${order.canceledBy.username}</strong> (${order.canceledBy.role})</div>
        </div>`
            : ""
        }

        <!-- Payment Proof -->
        ${
          order.paymentProofImg
            ? `
        <div class="proof-card">
          <div class="card-title">Payment Proof</div>
          <img class="proof-img" src="${order.paymentProofImg}" alt="Payment Proof" />
        </div>`
            : ""
        }

        <!-- Items Table -->
        <div class="items-card">
          <div class="items-card-title">Order Items (${order.orderItems?.length || 0})</div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Product</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${
                order.orderItems
                  ?.map(
                    (item, i) => `
                <tr>
                  <td style="color:#9CA3AF">${i + 1}</td>
                  <td>
                    ${item.product?.proudctImg ? `<img class="product-img" src="${item.product.proudctImg}" alt="" />` : ""}
                    <span class="product-name">${item.product?.name || "N/A"}</span>
                  </td>
                  <td style="font-weight:600">${item.quantity}</td>
                  <td>${parseFloat(item.price).toFixed(2)} EGP</td>
                  <td>${(parseFloat(item.price) * item.quantity).toFixed(2)} EGP</td>
                </tr>`,
                  )
                  .join("") || ""
              }
            </tbody>
          </table>
          <div class="totals">
            <div class="totals-box">
              <hr class="totals-divider" />
              <div class="totals-grand">
                <span>Grand Total</span>
                <span>${parseFloat(order.totalPrice).toFixed(2)} EGP</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="footer">
          <p>Thank you for your order! · Generated on ${new Date().toLocaleString()}</p>
        </div>

        <!-- Print Actions -->
        <div class="no-print">
          <button class="btn btn-dark" onclick="window.print()">🖨 Print Order</button>
          <button class="btn btn-gray" onclick="window.close()">Close</button>
        </div>
      </body>
      </html>
    `;
    printWindow.document.write(orderHtml);
    printWindow.document.close();
  };

  // ── Guards ─────────────────────────────────────────────────────────────────
  if (isLoading)
    return (
      <DataLoader message={t("Loading Order Details") || "Loading order..."} />
    );
  if (error) throw error;
  if (!order) {
    return (
      <div className="p-6 text-center">
        <p style={{ color: theme.colors.textSecondary }}>
          {t("Order not found") || "Order not found"}
        </p>
      </div>
    );
  }

  const pm = order.paymentMethod;
  const pmColor = pm ? PAYMENT_TYPE_COLORS[pm.type] || "#6b7280" : null;

  return (
    <div className="p-3 sm:p-4 lg:p-6">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/orders")}
            className="p-2 rounded-lg transition-all"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${theme.colors.border}`,
              color: theme.colors.text,
            }}
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1
              className="text-xl sm:text-2xl font-bold"
              style={{ color: theme.colors.text }}
            >
              {t("Order Details") || "Order Details"}
            </h1>
            <p
              className="text-xs font-mono mt-0.5"
              style={{ color: theme.colors.textMuted }}
            >
              #{order.id.slice(0, 8).toUpperCase()}
            </p>
          </div>
        </div>
        <button
          onClick={handlePrintOrder}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium transition-all"
          style={{ backgroundColor: theme.colors.primary }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = theme.colors.primaryHover)
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = theme.colors.primary)
          }
        >
          <Printer size={16} />
          {t("Print Order") || "Print Order"}
        </button>
      </div>

      {/* ── Status + Date Bar ── */}
      <div
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-4 sm:p-5 rounded-xl mb-5"
        style={{
          backgroundColor: theme.colors.surface,
          border: `1px solid ${theme.colors.border}`,
        }}
      >
        <div>
          <p
            className="text-xs mb-1.5"
            style={{ color: theme.colors.textSecondary }}
          >
            {t("Order Status") || "Order Status"}
          </p>
          <StatusBadge status={order.status} large />
        </div>
        <div className="text-left sm:text-right">
          <p
            className="text-xs mb-1"
            style={{ color: theme.colors.textSecondary }}
          >
            {t("Order Date") || "Order Date"}
          </p>
          <p
            className="text-sm font-semibold"
            style={{ color: theme.colors.text }}
          >
            {new Date(order.createdAt).toLocaleDateString()} —{" "}
            {new Date(order.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
          {order.reservedUntil && (
            <p className="text-xs mt-0.5" style={{ color: "#B45309" }}>
              ⏳ {t("Reserved until") || "Reserved until"}:{" "}
              {new Date(order.reservedUntil).toLocaleString()}
            </p>
          )}
        </div>
      </div>

      {/* ── Info Cards Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
        {/* Customer Info */}
        <div
          className="p-5 rounded-xl"
          style={{
            backgroundColor: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${theme.colors.primary}15` }}
            >
              <User size={16} style={{ color: theme.colors.primary }} />
            </div>
            <h2
              className="text-sm font-bold"
              style={{ color: theme.colors.text }}
            >
              {t("Customer Information") || "Customer Information"}
            </h2>
          </div>
          <div className="space-y-2.5">
            <div className="flex justify-between items-center">
              <span
                className="text-xs"
                style={{ color: theme.colors.textSecondary }}
              >
                {t("Name") || "Name"}
              </span>
              <span
                className="text-sm font-semibold"
                style={{ color: theme.colors.text }}
              >
                {order.userName || order.user?.username || "N/A"}
              </span>
            </div>
            {(order.userPhone || order.user?.phone) && (
              <div className="flex justify-between items-center">
                <span
                  className="text-xs"
                  style={{ color: theme.colors.textSecondary }}
                >
                  {t("Phone") || "Phone"}
                </span>
                <span
                  className="text-sm font-medium flex items-center gap-1"
                  style={{ color: theme.colors.text }}
                >
                  <Phone size={12} />
                  {order.userPhone || order.user?.phone}
                </span>
              </div>
            )}
            {order.user?.email && (
              <div className="flex justify-between items-center">
                <span
                  className="text-xs"
                  style={{ color: theme.colors.textSecondary }}
                >
                  {t("Email") || "Email"}
                </span>
                <span className="text-xs" style={{ color: theme.colors.text }}>
                  {order.user.email}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Delivery Address */}
        <div
          className="p-5 rounded-xl"
          style={{
            backgroundColor: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${theme.colors.primary}15` }}
            >
              <MapPin size={16} style={{ color: theme.colors.primary }} />
            </div>
            <h2
              className="text-sm font-bold"
              style={{ color: theme.colors.text }}
            >
              {t("Delivery Address") || "Delivery Address"}
            </h2>
          </div>
          {order.addressName ? (
            <div className="space-y-2.5">
              <p className="text-sm" style={{ color: theme.colors.text }}>
                {order.addressName}
              </p>
              {order.addressLat && order.addressLng && (
                <p
                  className="text-xs font-mono"
                  style={{ color: theme.colors.textMuted }}
                >
                  {parseFloat(order.addressLat).toFixed(5)},{" "}
                  {parseFloat(order.addressLng).toFixed(5)}
                </p>
              )}
            </div>
          ) : (
            <p
              className="text-xs italic"
              style={{ color: theme.colors.textMuted }}
            >
              {t("No address provided") || "No address provided"}
            </p>
          )}
        </div>

        {/* Payment Method */}
        {pm && (
          <div
            className="p-5 rounded-xl"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${theme.colors.border}`,
            }}
          >
            <div className="flex items-center gap-2 mb-4">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${theme.colors.primary}15` }}
              >
                <CreditCard size={16} style={{ color: theme.colors.primary }} />
              </div>
              <h2
                className="text-sm font-bold"
                style={{ color: theme.colors.text }}
              >
                {t("Payment Method") || "Payment Method"}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                style={{ backgroundColor: pmColor }}
              >
                {pm.name.charAt(0)}
              </div>
              <div>
                <p
                  className="text-sm font-semibold"
                  style={{ color: theme.colors.text }}
                >
                  {pm.name}
                </p>
                {pm.accountNumber && (
                  <p
                    className="text-xs mt-0.5"
                    style={{ color: theme.colors.textMuted }}
                  >
                    {pm.accountNumber}
                  </p>
                )}
                <p
                  className="text-xs mt-0.5"
                  style={{ color: theme.colors.textMuted }}
                >
                  {pm.type.replace(/_/g, " ")}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Cancellation Info */}
        {order.canceledBy && (
          <div
            className="p-5 rounded-xl"
            style={{
              backgroundColor: theme.colors.errorLight,
              border: `1px solid ${theme.colors.error}`,
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Ban size={16} style={{ color: theme.colors.error }} />
              <h2
                className="text-sm font-bold"
                style={{ color: theme.colors.error }}
              >
                {t("Cancellation Information") || "Cancellation Information"}
              </h2>
            </div>
            <p className="text-sm" style={{ color: theme.colors.text }}>
              {t("Cancelled by") || "Cancelled by"}:{" "}
              <span className="font-semibold">{order.canceledBy.username}</span>{" "}
              <span
                className="text-xs"
                style={{ color: theme.colors.textMuted }}
              >
                ({order.canceledBy.role})
              </span>
            </p>
          </div>
        )}
      </div>

      {/* ── Payment Proof Image (PAID status) ── */}
      {order.paymentProofImg && (
        <div
          className="p-5 rounded-xl mb-5"
          style={{
            backgroundColor: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: "#ECFDF515",
                border: "1px solid #6EE7B7",
              }}
            >
              <ImageIcon size={16} style={{ color: "#065F46" }} />
            </div>
            <div>
              <h2
                className="text-sm font-bold"
                style={{ color: theme.colors.text }}
              >
                {t("Payment Proof") || "Payment Proof"}
              </h2>
              <p className="text-xs" style={{ color: theme.colors.textMuted }}>
                {t("Uploaded by customer") || "Uploaded by customer"}
              </p>
            </div>
          </div>
          <div
            className="rounded-xl overflow-hidden"
            style={{ border: `1px solid ${theme.colors.border}` }}
          >
            <img
              src={order.paymentProofImg}
              alt="Payment Proof"
              className="w-full max-h-96 object-contain"
              style={{ backgroundColor: theme.colors.background }}
            />
          </div>
          <a
            href={order.paymentProofImg}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 mt-2 text-xs font-medium"
            style={{ color: theme.colors.primary }}
          >
            ↗ {t("Open full image") || "Open full image"}
          </a>
        </div>
      )}

      {/* ── Order Items ── */}
      <div
        className="rounded-xl overflow-hidden"
        style={{
          backgroundColor: theme.colors.surface,
          border: `1px solid ${theme.colors.border}`,
        }}
      >
        <div
          className="flex items-center gap-2 p-5 border-b"
          style={{ borderColor: theme.colors.border }}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${theme.colors.primary}15` }}
          >
            <Package size={16} style={{ color: theme.colors.primary }} />
          </div>
          <div>
            <h2
              className="text-sm font-bold"
              style={{ color: theme.colors.text }}
            >
              {t("Order Items") || "Order Items"}
            </h2>
            <p className="text-xs" style={{ color: theme.colors.textMuted }}>
              {order.orderItems?.length || 0} {t("products") || "products"}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: theme.colors.background }}>
                {[
                  "#",
                  t("Product") || "Product",
                  t("Qty") || "Qty",
                  t("Unit Price") || "Unit Price",
                  t("Total") || "Total",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                    style={{
                      color: theme.colors.textSecondary,
                      borderBottom: `1px solid ${theme.colors.border}`,
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {order.orderItems?.map((item, index) => (
                <tr
                  key={item.id}
                  style={{ borderBottom: `1px solid ${theme.colors.border}` }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = `${theme.colors.primary}06`)
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "transparent")
                  }
                >
                  <td
                    className="px-5 py-3.5 text-xs"
                    style={{ color: theme.colors.textMuted }}
                  >
                    {index + 1}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      {item.product?.proudctImg ? (
                        <img
                          src={item.product.proudctImg}
                          alt={item.product.name}
                          className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                          style={{ border: `1px solid ${theme.colors.border}` }}
                        />
                      ) : (
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{
                            backgroundColor: theme.colors.background,
                            border: `1px solid ${theme.colors.border}`,
                          }}
                        >
                          <Package
                            size={14}
                            style={{ color: theme.colors.textMuted }}
                          />
                        </div>
                      )}
                      <span
                        className="text-sm font-medium"
                        style={{ color: theme.colors.text }}
                      >
                        {item.product?.name || "N/A"}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold"
                      style={{
                        backgroundColor: theme.colors.background,
                        color: theme.colors.text,
                        border: `1px solid ${theme.colors.border}`,
                      }}
                    >
                      {item.quantity}
                    </span>
                  </td>
                  <td
                    className="px-5 py-3.5 text-sm"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    {parseFloat(item.price).toFixed(2)}{" "}
                    <span
                      className="text-xs"
                      style={{ color: theme.colors.textMuted }}
                    >
                      EGP
                    </span>
                  </td>
                  <td
                    className="px-5 py-3.5 text-sm font-bold"
                    style={{ color: theme.colors.success }}
                  >
                    {(parseFloat(item.price) * item.quantity).toFixed(2)}{" "}
                    <span
                      className="text-xs font-normal"
                      style={{ color: theme.colors.textMuted }}
                    >
                      EGP
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Grand Total */}
        <div
          className="flex justify-end p-5 border-t"
          style={{ borderColor: theme.colors.border }}
        >
          <div className="text-right">
            <p
              className="text-xs mb-1"
              style={{ color: theme.colors.textSecondary }}
            >
              {t("Grand Total") || "Grand Total"}
            </p>
            <p
              className="text-3xl font-bold"
              style={{ color: theme.colors.success }}
            >
              {parseFloat(order.totalPrice).toFixed(2)}{" "}
              <span
                className="text-base font-normal"
                style={{ color: theme.colors.textMuted }}
              >
                EGP
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SingleOrder() {
  return (
    <ApiErrorBoundary>
      <Suspense fallback={<ComponentLoader />}>
        <SingleOrderContent />
      </Suspense>
    </ApiErrorBoundary>
  );
}
