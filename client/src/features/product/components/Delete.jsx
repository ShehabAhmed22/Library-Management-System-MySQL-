import { AlertTriangle, Trash2 } from "lucide-react";

// Components
import Modal from "../../../components/global/Modal";

// Context
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";

export default function DeleteProduct({ isOpen, onClose, onConfirm, product }) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  if (!product) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t("Delete Product") || "Delete Product"}
      size="md"
    >
      <div className="space-y-4">
        {/* Warning Icon */}
        <div className="flex justify-center">
          <div
            className="p-4 rounded-full"
            style={{ backgroundColor: theme.colors.errorLight }}
          >
            <AlertTriangle size={48} style={{ color: theme.colors.error }} />
          </div>
        </div>

        {/* Message */}
        <div className="text-center space-y-2">
          <p
            className="text-lg font-semibold"
            style={{ color: theme.colors.text }}
          >
            {t("Are you sure?") || "Are you sure?"}
          </p>
          <p style={{ color: theme.colors.textSecondary }}>
            {t("Do you really want to delete") ||
              "Do you really want to delete"}{" "}
            <span
              className="font-semibold"
              style={{ color: theme.colors.text }}
            >
              "{product.name}"
            </span>
            ?{" "}
            {t("This action cannot be undone.") ||
              "This action cannot be undone."}
          </p>
        </div>

        {/* Product Info */}
        {product.proudctImg && (
          <div className="flex justify-center">
            <img
              src={product.proudctImg}
              alt={product.name}
              className="w-32 h-32 object-cover rounded-lg"
              style={{ border: `1px solid ${theme.colors.border}` }}
            />
          </div>
        )}

        <div
          className="p-4 rounded-lg space-y-2"
          style={{ backgroundColor: theme.colors.surface }}
        >
          <div className="flex justify-between">
            <span style={{ color: theme.colors.textSecondary }}>
              {t("Price") || "Price"}:
            </span>
            <span
              className="font-semibold"
              style={{ color: theme.colors.text }}
            >
              ${parseFloat(product.price).toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: theme.colors.textSecondary }}>
              {t("Stock") || "Stock"}:
            </span>
            <span
              className="font-semibold"
              style={{ color: theme.colors.text }}
            >
              {product.stockQuantity}
            </span>
          </div>
          {product.category && (
            <div className="flex justify-between">
              <span style={{ color: theme.colors.textSecondary }}>
                {t("Category") || "Category"}:
              </span>
              <span
                className="font-semibold"
                style={{ color: theme.colors.text }}
              >
                {product.category.name}
              </span>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-3 justify-end pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg transition-colors"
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
            {t("Cancel") || "Cancel"}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-colors"
            style={{ backgroundColor: theme.colors.error }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = "0.9";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = "1";
            }}
          >
            <Trash2 size={18} />
            {t("Delete") || "Delete"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
