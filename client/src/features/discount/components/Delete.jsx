import { X } from "lucide-react";

export default function DeleteModal({
  isOpen,
  onClose,
  onConfirm,
  discountInfo,
  theme,
  t,
}) {
  if (!isOpen || !discountInfo) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
      onClick={onClose}
    >
      <div
        className="rounded-lg shadow-xl max-w-md w-full p-6"
        style={{ backgroundColor: theme.colors.background }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3
            className="text-xl font-bold"
            style={{ color: theme.colors.text }}
          >
            {t("Delete Discount") || "Delete Discount"}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg transition-colors"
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

        <div className="mb-6">
          <p className="mb-4" style={{ color: theme.colors.textSecondary }}>
            {t("Are you sure you want to delete this discount?") ||
              "Are you sure you want to delete this discount?"}
          </p>

          {/* Discount Details */}
          <div
            className="p-4 rounded-lg space-y-2"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${theme.colors.border}`,
            }}
          >
            <div className="flex items-center gap-3">
              {discountInfo.product?.proudctImg && (
                <img
                  src={discountInfo.product.proudctImg}
                  alt={discountInfo.product.name}
                  className="w-12 h-12 object-cover rounded"
                />
              )}
              <div>
                <p
                  className="font-semibold"
                  style={{ color: theme.colors.text }}
                >
                  {discountInfo.product?.name}
                </p>
                <p
                  className="text-sm"
                  style={{ color: theme.colors.textSecondary }}
                >
                  {discountInfo.type === "PERCENTAGE"
                    ? `${discountInfo.value}% OFF`
                    : `$${parseFloat(discountInfo.value).toFixed(2)} OFF`}
                </p>
              </div>
            </div>
          </div>

          <p
            className="mt-4 text-sm font-medium"
            style={{ color: theme.colors.error }}
          >
            {t("This action cannot be undone.") ||
              "This action cannot be undone."}
          </p>
        </div>

        <div className="flex gap-3 justify-end">
          <button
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
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg text-white transition-colors"
            style={{ backgroundColor: theme.colors.error }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = "0.9";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = "1";
            }}
          >
            {t("Delete") || "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
