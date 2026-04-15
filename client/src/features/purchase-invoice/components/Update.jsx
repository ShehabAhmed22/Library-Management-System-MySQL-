import { useState } from "react";
import { Loader2, AlertTriangle } from "lucide-react";

// Components
import Modal from "../../../components/global/Modal";

// React-Query && Context
import { useUpdatePurchaseInvoice } from "../../../store/purcahseInvoice/purcahseInvoice.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "react-hot-toast";

export default function UpdatePurchaseInvoice({ isOpen, onClose, invoice }) {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [isConfirmed, setIsConfirmed] = useState(false);

  // Mutation
  const updateMutation = useUpdatePurchaseInvoice();

  // Handler
  const handleConfirm = async () => {
    if (!invoice) return;

    try {
      await updateMutation.mutateAsync({
        invoiceId: invoice.id,
        status: "DELETED",
      });
      toast.success(
        t("Invoice marked as deleted successfully!") ||
          "Invoice marked as deleted successfully!",
      );
      handleClose();
    } catch (error) {
      toast.error(
        t("Failed to update invoice status") ||
          "Failed to update invoice status",
      );
      console.error("Update error:", error);
    }
  };

  const handleClose = () => {
    setIsConfirmed(false);
    onClose();
  };

  if (!invoice) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t("Mark Invoice as Deleted") || "Mark Invoice as Deleted"}
      size="lg"
    >
      <div className="space-y-6">
        {/* Warning Message */}
        <div
          className="p-4 rounded-lg flex items-start gap-3"
          style={{
            backgroundColor: theme.colors.errorLight,
            border: `1px solid ${theme.colors.error}`,
          }}
        >
          <AlertTriangle
            size={24}
            style={{ color: theme.colors.error, flexShrink: 0 }}
          />
          <div>
            <h4
              className="font-semibold mb-2"
              style={{ color: theme.colors.error }}
            >
              {t("Warning: This action will affect stock levels") ||
                "Warning: This action will affect stock levels"}
            </h4>
            <p
              className="text-sm"
              style={{ color: theme.colors.textSecondary }}
            >
              {t(
                "Marking this invoice as DELETED will decrease the stock quantity for all products in this invoice. This action cannot be undone.",
              ) ||
                "Marking this invoice as DELETED will decrease the stock quantity for all products in this invoice. This action cannot be undone."}
            </p>
          </div>
        </div>

        {/* Invoice Details */}
        <div
          className="p-4 rounded-lg space-y-3"
          style={{
            backgroundColor: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
          }}
        >
          <h4
            className="font-semibold text-lg"
            style={{ color: theme.colors.text }}
          >
            {t("Invoice Details") || "Invoice Details"}
          </h4>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p style={{ color: theme.colors.textSecondary }}>
                {t("Invoice Number") || "Invoice Number"}
              </p>
              <p className="font-semibold" style={{ color: theme.colors.text }}>
                {invoice.invoiceNumber}
              </p>
            </div>

            <div>
              <p style={{ color: theme.colors.textSecondary }}>
                {t("Supplier") || "Supplier"}
              </p>
              <p className="font-semibold" style={{ color: theme.colors.text }}>
                {invoice.supplier?.name || "N/A"}
              </p>
            </div>

            <div>
              <p style={{ color: theme.colors.textSecondary }}>
                {t("Total Amount") || "Total Amount"}
              </p>
              <p
                className="font-semibold text-lg"
                style={{ color: theme.colors.success }}
              >
                ${parseFloat(invoice.totalAmount).toFixed(2)}
              </p>
            </div>

            <div>
              <p style={{ color: theme.colors.textSecondary }}>
                {t("Items Count") || "Items Count"}
              </p>
              <p className="font-semibold" style={{ color: theme.colors.text }}>
                {invoice.invoiceItems?.length || 0} {t("items") || "items"}
              </p>
            </div>
          </div>

          {/* Items List */}
          {invoice.invoiceItems && invoice.invoiceItems.length > 0 && (
            <div className="mt-4">
              <p
                className="font-semibold mb-2"
                style={{ color: theme.colors.text }}
              >
                {t("Products affected") || "Products affected"}:
              </p>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {invoice.invoiceItems.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center p-2 rounded"
                    style={{
                      backgroundColor: theme.colors.background,
                    }}
                  >
                    <span
                      className="text-sm"
                      style={{ color: theme.colors.text }}
                    >
                      {item.product?.name || "N/A"}
                    </span>
                    <span
                      className="text-sm font-semibold"
                      style={{ color: theme.colors.error }}
                    >
                      -{item.quantity} units
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Confirmation Checkbox */}
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="confirm"
            checked={isConfirmed}
            onChange={(e) => setIsConfirmed(e.target.checked)}
            className="mt-1 w-4 h-4 cursor-pointer"
          />
          <label
            htmlFor="confirm"
            className="text-sm cursor-pointer"
            style={{ color: theme.colors.text }}
          >
            {t(
              "I understand that this will decrease stock levels and cannot be undone",
            ) ||
              "I understand that this will decrease stock levels and cannot be undone"}
          </label>
        </div>

        {/* Buttons */}
        <div
          className="flex gap-3 justify-end pt-4 border-t"
          style={{ borderColor: theme.colors.border }}
        >
          <button
            type="button"
            onClick={handleClose}
            disabled={updateMutation.isLoading}
            className="px-6 py-2 rounded-lg transition-colors disabled:opacity-50"
            style={{
              backgroundColor: theme.colors.border,
              color: theme.colors.text,
            }}
          >
            {t("Cancel") || "Cancel"}
          </button>
          <button
            onClick={handleConfirm}
            disabled={updateMutation.isLoading || !isConfirmed}
            className="flex items-center gap-2 px-6 py-2 rounded-lg text-white transition-colors disabled:opacity-50"
            style={{ backgroundColor: theme.colors.error }}
          >
            {updateMutation.isLoading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {t("Processing...") || "Processing..."}
              </>
            ) : (
              <>
                <AlertTriangle size={18} />
                {t("Mark as Deleted") || "Mark as Deleted"}
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
