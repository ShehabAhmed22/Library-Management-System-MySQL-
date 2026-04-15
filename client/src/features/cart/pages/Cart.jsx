import { useState } from "react";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  MapPin,
  Check,
  CreditCard,
  Clock,
  Upload,
  ChevronRight,
  X,
  Loader2,
  Phone,
  ImageIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// Components
import MapLocationSelector from "../components/MapLocationSelector";

// Context & React-Query
import {
  useCreateOrder,
  useUploadPaymentProof,
} from "../../../store/order/order.slice";
import { useGetPaymentMethods } from "../../../store/paymentMethod/paymentMethod.slice";
import { useCart } from "../../../context/CartContext";
import { useAuth } from "../../../context/AuthContext";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";
import toast from "react-hot-toast";

// ─── Upload helper ────────────────────────────────────────────────────────────
const getUploadUrl = (file) => {
  if (file.type.startsWith("image/")) {
    return "https://api.cloudinary.com/v1_1/dkqpzws52/image/upload";
  } else if (file.type.startsWith("video/")) {
    return "https://api.cloudinary.com/v1_1/dkqpzws52/video/upload";
  } else {
    throw new Error("Unsupported file type");
  }
};

const uploadFile = async (file) => {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", "upload");
  const uploadUrl = getUploadUrl(file);
  const uploadRes = await axios.post(uploadUrl, data);
  return uploadRes.data.url;
};

// ─── Phone Validation ─────────────────────────────────────────────────────────
const VALID_PREFIXES = ["010", "011", "012", "015"];

const validatePhone = (phone) => {
  if (!phone) return "Phone number is required";
  if (phone.length !== 11) return "Phone number must be exactly 11 digits";
  if (!VALID_PREFIXES.some((p) => phone.startsWith(p)))
    return "Phone must start with 010, 011, 012, or 015";
  if (!/^\d+$/.test(phone)) return "Phone number must contain digits only";
  return null;
};

// ─── Payment Type Colors ──────────────────────────────────────────────────────
const PAYMENT_TYPE_COLORS = {
  VODAFONE_CASH: "#e4002b",
  ORANGE_CASH: "#ff6600",
  ETISALAT_CASH: "#007a3d",
  INSTAPAY: "#5c2d91",
  OTHER: "#6b7280",
};

// ─── Payment Proof Upload Modal ───────────────────────────────────────────────
function PaymentProofModal({ orderId, onClose, theme, t }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const uploadPaymentProof = useUploadPaymentProof();

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;
    if (!selected.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error(
        t("Please select a payment screenshot") ||
          "Please select a payment screenshot",
      );
      return;
    }
    setIsUploading(true);
    try {
      const url = await uploadFile(file);
      await uploadPaymentProof.mutateAsync({ orderId, paymentProofImg: url });
      toast.success(
        t("Payment proof uploaded! Your order status is now PAID.") ||
          "Payment proof uploaded! Your order status is now PAID.",
      );
      onClose();
    } catch (err) {
      toast.error(
        err?.response?.data?.error ||
          t("Failed to upload payment proof") ||
          "Failed to upload payment proof",
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
    >
      <div
        className="w-full max-w-md rounded-2xl p-6 shadow-2xl relative"
        style={{
          backgroundColor: theme.colors.surface,
          border: `1px solid ${theme.colors.border}`,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2
              className="text-lg font-bold"
              style={{ color: theme.colors.text }}
            >
              {t("Upload Payment Proof") || "Upload Payment Proof"}
            </h2>
            <p
              className="text-xs mt-0.5"
              style={{ color: theme.colors.textMuted }}
            >
              {t("Upload your payment screenshot to confirm your order") ||
                "Upload your payment screenshot to confirm your order"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-all"
            style={{
              backgroundColor: theme.colors.background,
              color: theme.colors.textMuted,
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Upload Area */}
        <label
          htmlFor="payment-proof-input"
          className="flex flex-col items-center justify-center w-full rounded-xl cursor-pointer transition-all mb-4"
          style={{
            border: `2px dashed ${preview ? theme.colors.primary : theme.colors.border}`,
            backgroundColor: preview
              ? `${theme.colors.primary}08`
              : theme.colors.background,
            minHeight: "180px",
          }}
        >
          {preview ? (
            <img
              src={preview}
              alt="Payment proof preview"
              className="w-full h-44 object-contain rounded-xl p-2"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 p-6">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${theme.colors.primary}15` }}
              >
                <ImageIcon size={22} style={{ color: theme.colors.primary }} />
              </div>
              <p
                className="text-sm font-medium"
                style={{ color: theme.colors.text }}
              >
                {t("Click to select screenshot") ||
                  "Click to select screenshot"}
              </p>
              <p className="text-xs" style={{ color: theme.colors.textMuted }}>
                PNG, JPG, JPEG supported
              </p>
            </div>
          )}
          <input
            id="payment-proof-input"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>

        {preview && (
          <button
            onClick={() => {
              setFile(null);
              setPreview(null);
            }}
            className="w-full text-xs py-1.5 mb-3 rounded-lg transition-all"
            style={{
              color: theme.colors.textMuted,
              backgroundColor: theme.colors.background,
            }}
          >
            {t("Choose different image") || "Choose different image"}
          </button>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg font-medium text-sm transition-all"
            style={{
              backgroundColor: theme.colors.background,
              border: `1px solid ${theme.colors.border}`,
              color: theme.colors.textSecondary,
            }}
          >
            {t("Skip for now") || "Skip for now"}
          </button>
          <button
            onClick={handleUpload}
            disabled={!file || isUploading}
            className="flex-1 py-2.5 rounded-lg font-semibold text-white text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: theme.colors.primary }}
          >
            {isUploading ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                {t("Uploading...") || "Uploading..."}
              </>
            ) : (
              <>
                <Upload size={15} />
                {t("Upload & Confirm") || "Upload & Confirm"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Cart Component ──────────────────────────────────────────────────────
function Cart() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const { currentUser } = useAuth();
  const { cart, updateQuantity, removeFromCart, clearCart, getCartTotals } =
    useCart();
  const navigate = useNavigate();

  const createOrder = useCreateOrder();
  const { data: paymentMethodsData, isLoading: isLoadingPM } =
    useGetPaymentMethods();
  const paymentMethods = paymentMethodsData?.data || [];

  const [isMapOpen, setIsMapOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState(null);
  const [orderMode, setOrderMode] = useState(null); // "reserve" | "pay"

  // Phone field
  const [userPhone, setUserPhone] = useState(currentUser?.phone || "");
  const [phoneError, setPhoneError] = useState(null);
  const [phoneTouched, setPhoneTouched] = useState(false);

  // Payment proof modal
  const [proofModal, setProofModal] = useState({ open: false, orderId: null });

  const { subtotal, totalItems } = getCartTotals();

  // ── Phone Handlers ──────────────────────────────────────────────────────────
  const handlePhoneChange = (e) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 11);
    setUserPhone(val);
    if (phoneTouched) setPhoneError(validatePhone(val));
  };

  const handlePhoneBlur = () => {
    setPhoneTouched(true);
    setPhoneError(validatePhone(userPhone));
  };

  // ── Location ────────────────────────────────────────────────────────────────
  const handleLocationSelect = (location) => {
    setSelectedLocation(location);
    setIsMapOpen(false);
    toast.success(t("locationSelected") || "Location selected");
  };

  // ── Create Order ────────────────────────────────────────────────────────────
  const handleCreateOrder = async () => {
    if (!currentUser) {
      toast.error(
        t("Please login to create an order") ||
          "Please login to create an order",
      );
      navigate("/auth");
      return;
    }
    if (cart.length === 0) {
      toast.error(t("Your cart is empty") || "Your cart is empty");
      return;
    }
    if (!selectedLocation) {
      toast.error(
        t("Please select a delivery location") ||
          "Please select a delivery location",
      );
      return;
    }

    // Validate phone
    const phoneErr = validatePhone(userPhone);
    if (phoneErr) {
      setPhoneTouched(true);
      setPhoneError(phoneErr);
      toast.error(phoneErr);
      return;
    }

    const baseOrderData = {
      items: cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
      addressName: selectedLocation.address,
      addressLat: selectedLocation.lat.toString(),
      addressLng: selectedLocation.lng.toString(),
      userPhone,
    };

    // Reserve mode
    if (orderMode === "reserve") {
      try {
        const res = await createOrder.mutateAsync(baseOrderData);
        clearCart();
        setSelectedLocation(null);
        toast.success(
          t("Order reserved for 24 hours! Select a payment method later.") ||
            "Order reserved for 24 hours! Select a payment method later.",
        );
      } catch (error) {
        toast.error(
          error?.response?.data?.error ||
            t("Error creating order") ||
            "Error creating order",
        );
      }
      return;
    }

    // Pay mode
    if (orderMode === "pay") {
      if (!selectedPaymentMethodId) {
        toast.error(
          t("pleaseSelectPaymentMethod") || "Please select a payment method",
        );
        return;
      }
      try {
        const res = await createOrder.mutateAsync({
          ...baseOrderData,
          paymentMethodId: selectedPaymentMethodId,
        });
        const newOrderId = res?.data?.id || res?.id;
        clearCart();
        setSelectedLocation(null);
        toast.success(
          t("Order created! Please upload your payment proof.") ||
            "Order created! Please upload your payment proof.",
        );
        // Open proof upload modal
        if (newOrderId) {
          setProofModal({ open: true, orderId: newOrderId });
        }
      } catch (error) {
        toast.error(
          error?.response?.data?.error ||
            t("Error creating order") ||
            "Error creating order",
        );
      }
    }
  };

  // ── Empty Cart ───────────────────────────────────────────────────────────────
  if (cart.length === 0 && !proofModal.open) {
    return (
      <div
        className="min-h-screen p-6 flex items-center justify-center"
        style={{ backgroundColor: theme.colors.background }}
      >
        <div className="text-center">
          <ShoppingCart
            size={80}
            style={{ color: theme.colors.textMuted }}
            className="mx-auto mb-4"
          />
          <h2
            className="text-2xl font-bold mb-2"
            style={{ color: theme.colors.text }}
          >
            {t("Your cart is empty") || "Your cart is empty"}
          </h2>
          <p className="mb-6" style={{ color: theme.colors.textSecondary }}>
            {t("Add some products to get started") ||
              "Add some products to get started"}
          </p>
          <button
            className="px-6 py-3 rounded-lg text-white font-medium"
            style={{ backgroundColor: theme.colors.primary }}
            onClick={() => navigate("/")}
          >
            {t("Continue Shopping") || "Continue Shopping"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen p-6"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="max-w-6xl mx-auto">
        <h1
          className="text-3xl font-bold mb-8"
          style={{ color: theme.colors.text }}
        >
          {t("Shopping Cart") || "Shopping Cart"}
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ── Cart Items ──────────────────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-lg"
                style={{
                  backgroundColor: theme.colors.surface,
                  border: `1px solid ${theme.colors.border}`,
                }}
              >
                <div className="flex gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3
                      className="font-semibold mb-1 truncate"
                      style={{ color: theme.colors.text }}
                    >
                      {item.name}
                    </h3>
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className="font-bold"
                        style={{ color: theme.colors.primary }}
                      >
                        {item.price} {t("EGP") || "EGP"}
                      </span>
                      {item.hasDiscount && (
                        <span
                          className="text-sm line-through"
                          style={{ color: theme.colors.textMuted }}
                        >
                          {item.originalPrice} {t("EGP") || "EGP"}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="p-1 rounded transition-all"
                          style={{
                            backgroundColor: theme.colors.background,
                            color: theme.colors.text,
                          }}
                        >
                          <Minus size={16} />
                        </button>
                        <span
                          className="px-4 py-1 rounded text-sm font-medium"
                          style={{
                            backgroundColor: theme.colors.background,
                            color: theme.colors.text,
                          }}
                        >
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.stockQuantity}
                          className="p-1 rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          style={{
                            backgroundColor: theme.colors.background,
                            color: theme.colors.text,
                          }}
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 rounded transition-all"
                        style={{
                          backgroundColor: theme.colors.errorLight,
                          color: theme.colors.error,
                        }}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    {item.quantity >= item.stockQuantity && (
                      <p
                        className="text-xs mt-2"
                        style={{ color: theme.colors.warning }}
                      >
                        {t("maxStockReached") || "Maximum stock reached"}
                      </p>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p
                      className="font-bold text-lg"
                      style={{ color: theme.colors.text }}
                    >
                      {(parseFloat(item.price) * item.quantity).toFixed(2)}{" "}
                      {t("EGP") || "EGP"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Order Summary ───────────────────────────────────────────── */}
          <div className="lg:col-span-1">
            <div
              className="p-6 rounded-lg sticky top-6 space-y-5"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
              }}
            >
              <h2
                className="text-xl font-bold"
                style={{ color: theme.colors.text }}
              >
                {t("Order Summary") || "Order Summary"}
              </h2>

              {/* Price breakdown */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span style={{ color: theme.colors.textSecondary }}>
                    {t("Items") || "Items"} ({totalItems})
                  </span>
                  <span style={{ color: theme.colors.text }}>
                    {subtotal} {t("EGP") || "EGP"}
                  </span>
                </div>
                <div
                  className="border-t pt-2"
                  style={{ borderColor: theme.colors.border }}
                >
                  <div className="flex justify-between font-bold text-base">
                    <span style={{ color: theme.colors.text }}>
                      {t("Total") || "Total"}
                    </span>
                    <span style={{ color: theme.colors.primary }}>
                      {subtotal} {t("EGP") || "EGP"}
                    </span>
                  </div>
                </div>
              </div>

              {/* ── Phone Number Field ── */}
              <div>
                <label
                  className="text-sm font-semibold mb-1.5 flex items-center gap-1.5"
                  style={{ color: theme.colors.text }}
                >
                  <Phone size={14} />
                  {t("Phone Number") || "Phone Number"}
                  <span style={{ color: theme.colors.error }}>*</span>
                </label>
                <input
                  type="tel"
                  value={userPhone}
                  onChange={handlePhoneChange}
                  onBlur={handlePhoneBlur}
                  placeholder="01xxxxxxxxx"
                  maxLength={11}
                  className="w-full px-3 py-2.5 rounded-lg text-sm transition-all outline-none"
                  style={{
                    backgroundColor: theme.colors.background,
                    border: `1.5px solid ${
                      phoneError && phoneTouched
                        ? theme.colors.error || "#ef4444"
                        : phoneTouched && !phoneError
                          ? theme.colors.success || "#16a34a"
                          : theme.colors.border
                    }`,
                    color: theme.colors.text,
                  }}
                />
                {phoneError && phoneTouched && (
                  <p
                    className="text-xs mt-1"
                    style={{ color: theme.colors.error || "#ef4444" }}
                  >
                    {phoneError}
                  </p>
                )}
                {!phoneError && phoneTouched && (
                  <p
                    className="text-xs mt-1"
                    style={{ color: theme.colors.success || "#16a34a" }}
                  >
                    ✓ {t("Valid phone number") || "Valid phone number"}
                  </p>
                )}
                <p
                  className="text-xs mt-1"
                  style={{ color: theme.colors.textMuted }}
                >
                  {t("Starts with 010, 011, 012, or 015") ||
                    "Starts with 010, 011, 012, or 015"}
                </p>
              </div>

              {/* ── Location Button ── */}
              <div>
                <button
                  onClick={() => setIsMapOpen(true)}
                  className="w-full py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all font-medium text-sm"
                  style={{
                    backgroundColor: selectedLocation
                      ? theme.colors.successLight || "#dcfce7"
                      : theme.colors.background,
                    border: `1px solid ${selectedLocation ? theme.colors.success || "#16a34a" : theme.colors.border}`,
                    color: selectedLocation
                      ? theme.colors.success || "#16a34a"
                      : theme.colors.text,
                  }}
                >
                  {selectedLocation ? (
                    <Check size={16} />
                  ) : (
                    <MapPin size={16} />
                  )}
                  <span>
                    {selectedLocation
                      ? t("Location Selected ✓") || "Location Selected ✓"
                      : t("Select Delivery Location") ||
                        "Select Delivery Location"}
                  </span>
                </button>
                {selectedLocation && (
                  <div className="mt-1.5 flex items-start gap-1.5">
                    <p
                      className="text-xs flex-1 leading-relaxed"
                      style={{ color: theme.colors.textMuted }}
                    >
                      {selectedLocation.address}
                    </p>
                    <button
                      onClick={() => setSelectedLocation(null)}
                      style={{ color: theme.colors.textMuted }}
                    >
                      <X size={13} />
                    </button>
                  </div>
                )}
              </div>

              {/* ── Order Mode Selection ── */}
              <div>
                <p
                  className="text-sm font-semibold mb-2"
                  style={{ color: theme.colors.text }}
                >
                  {t("How would you like to order?") ||
                    "How would you like to order?"}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {/* Reserve Button */}
                  <button
                    onClick={() => {
                      setOrderMode("reserve");
                      setSelectedPaymentMethodId(null);
                    }}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-lg text-center transition-all text-xs font-medium"
                    style={{
                      backgroundColor:
                        orderMode === "reserve"
                          ? theme.colors.primaryLight || "#eff6ff"
                          : theme.colors.background,
                      border: `2px solid ${orderMode === "reserve" ? theme.colors.primary : theme.colors.border}`,
                      color:
                        orderMode === "reserve"
                          ? theme.colors.primary
                          : theme.colors.textSecondary,
                    }}
                  >
                    <Clock size={18} />
                    <span>{t("Reserve 24H") || "Reserve 24H"}</span>
                    <span
                      className="text-xs font-normal"
                      style={{
                        color: theme.colors.textMuted,
                        fontSize: "10px",
                      }}
                    >
                      {t("Pay Later") || "Pay later"}
                    </span>
                  </button>

                  {/* Pay Now Button */}
                  <button
                    onClick={() => setOrderMode("pay")}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-lg text-center transition-all text-xs font-medium"
                    style={{
                      backgroundColor:
                        orderMode === "pay"
                          ? theme.colors.primaryLight || "#eff6ff"
                          : theme.colors.background,
                      border: `2px solid ${orderMode === "pay" ? theme.colors.primary : theme.colors.border}`,
                      color:
                        orderMode === "pay"
                          ? theme.colors.primary
                          : theme.colors.textSecondary,
                    }}
                  >
                    <CreditCard size={18} />
                    <span>{t("Pay Now") || "Pay Now"}</span>
                    <span
                      className="text-xs font-normal"
                      style={{
                        color: theme.colors.textMuted,
                        fontSize: "10px",
                      }}
                    >
                      {t("Select wallet") || "Select wallet"}
                    </span>
                  </button>
                </div>
              </div>

              {/* ── Payment Methods (only if "pay" mode selected) ── */}
              {orderMode === "pay" && (
                <div>
                  <p
                    className="text-sm font-semibold mb-2"
                    style={{ color: theme.colors.text }}
                  >
                    {t("Select Payment Method") || "Select Payment Method"}
                  </p>

                  {isLoadingPM ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2
                        size={20}
                        className="animate-spin"
                        style={{ color: theme.colors.primary }}
                      />
                    </div>
                  ) : paymentMethods.length === 0 ? (
                    <p
                      className="text-xs text-center py-3"
                      style={{ color: theme.colors.textMuted }}
                    >
                      {t("No payment methods available") ||
                        "No payment methods available"}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {paymentMethods.map((pm) => {
                        const color = PAYMENT_TYPE_COLORS[pm.type] || "#6b7280";
                        const isSelected = selectedPaymentMethodId === pm.id;
                        return (
                          <button
                            key={pm.id}
                            onClick={() => setSelectedPaymentMethodId(pm.id)}
                            className="w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left"
                            style={{
                              backgroundColor: isSelected
                                ? `${color}15`
                                : theme.colors.background,
                              border: `2px solid ${isSelected ? color : theme.colors.border}`,
                            }}
                          >
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold text-xs"
                              style={{ backgroundColor: color }}
                            >
                              {pm.name.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p
                                className="text-sm font-semibold truncate"
                                style={{ color: theme.colors.text }}
                              >
                                {pm.name}
                              </p>
                              {pm.accountNumber && (
                                <p
                                  className="text-xs truncate"
                                  style={{ color: theme.colors.textMuted }}
                                >
                                  {pm.accountNumber}
                                </p>
                              )}
                            </div>
                            {isSelected && (
                              <Check
                                size={16}
                                className="flex-shrink-0"
                                style={{ color }}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Payment proof hint */}
                  {selectedPaymentMethodId && (
                    <div
                      className="mt-3 flex items-start gap-2 p-2.5 rounded-lg text-xs"
                      style={{
                        backgroundColor: theme.colors.warningLight || "#fefce8",
                        border: `1px solid ${theme.colors.warning || "#ca8a04"}`,
                        color: theme.colors.warning || "#ca8a04",
                      }}
                    >
                      <Upload size={13} className="flex-shrink-0 mt-0.5" />
                      <span>
                        {t(
                          "After placing the order, you'll be prompted to upload your payment screenshot.",
                        ) ||
                          "After placing the order, you'll be prompted to upload your payment screenshot."}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* ── Reserve hint ── */}
              {orderMode === "reserve" && (
                <div
                  className="flex items-start gap-2 p-2.5 rounded-lg text-xs"
                  style={{
                    backgroundColor: theme.colors.primaryLight || "#eff6ff",
                    border: `1px solid ${theme.colors.primary}`,
                    color: theme.colors.primary,
                  }}
                >
                  <Clock size={13} className="flex-shrink-0 mt-0.5" />
                  <span>
                    {t("reserveHint") ||
                      "Your order will be held for 24 hours. Stock is not reduced until confirmed."}
                  </span>
                </div>
              )}

              {/* ── Create Order Button ── */}
              <button
                onClick={handleCreateOrder}
                disabled={
                  createOrder.isPending ||
                  !selectedLocation ||
                  !orderMode ||
                  (orderMode === "pay" && !selectedPaymentMethodId)
                }
                className="w-full py-3 px-4 rounded-lg font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                style={{ backgroundColor: theme.colors.primary }}
                onMouseEnter={(e) => {
                  if (!e.currentTarget.disabled)
                    e.currentTarget.style.backgroundColor =
                      theme.colors.primaryHover;
                }}
                onMouseLeave={(e) => {
                  if (!e.currentTarget.disabled)
                    e.currentTarget.style.backgroundColor =
                      theme.colors.primary;
                }}
              >
                {createOrder.isPending ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    {t("Creating Order...") || "Creating Order..."}
                  </>
                ) : (
                  <>
                    {orderMode === "reserve"
                      ? t("Reserve Order") || "Reserve Order"
                      : orderMode === "pay"
                        ? t("Place Order") || "Place Order"
                        : t("Create Order") || "Create Order"}
                    <ChevronRight size={16} />
                  </>
                )}
              </button>

              {/* Validation hints */}
              {!selectedLocation && (
                <p
                  className="text-xs text-center"
                  style={{ color: theme.colors.textMuted }}
                >
                  ↑{" "}
                  {t("selectLocationFirst") ||
                    "Please select a delivery location first"}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Map Modal */}
      {isMapOpen && (
        <MapLocationSelector
          onSelect={handleLocationSelect}
          onClose={() => setIsMapOpen(false)}
        />
      )}

      {/* Payment Proof Upload Modal */}
      {proofModal.open && (
        <PaymentProofModal
          orderId={proofModal.orderId}
          onClose={() => setProofModal({ open: false, orderId: null })}
          theme={theme}
          t={t}
        />
      )}
    </div>
  );
}

export default Cart;
