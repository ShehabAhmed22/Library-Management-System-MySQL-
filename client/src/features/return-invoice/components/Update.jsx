import { useState } from "react";
import { Loader2, AlertTriangle, RotateCcw } from "lucide-react";

// Components
import Modal from "../../../components/global/Modal";

// React-Query && Context
import { useUpdateReturnInvoice } from "../../../store/returnInvoice/returnInvoice.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "react-hot-toast";

export default function UpdateReturnInvoice({ isOpen, onClose, invoice }) {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [isConfirmed, setIsConfirmed] = useState(false);

  // Mutation
  const updateMutation = useUpdateReturnInvoice();

  // Handler
  const handleConfirm = async () => {
    if (!invoice) return;

    try {
      await updateMutation.mutateAsync({
        invoiceId: invoice.id,
        status: "DELETED",
      });
      toast.success(
        t("Return invoice marked as deleted successfully!") ||
          "Return invoice marked as deleted successfully!",
      );
      handleClose();
    } catch (error) {
      toast.error(
        t("Failed to update return invoice status") ||
          "Failed to update return invoice status",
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
      title={
        t("Mark Return Invoice as Deleted") || "Mark Return Invoice as Deleted"
      }
      size="lg"
    >
      <div className="space-y-6">
        {/* Warning Message */}
        <div
          className="p-4 rounded-lg flex items-start gap-3"
          style={{
            backgroundColor: theme.colors.successLight,
            border: `1px solid ${theme.colors.success}`,
          }}
        >
          <RotateCcw
            size={24}
            style={{ color: theme.colors.success, flexShrink: 0 }}
          />
          <div>
            <h4
              className="font-semibold mb-2"
              style={{ color: theme.colors.success }}
            >
              {t("This action will increase stock levels") ||
                "This action will increase stock levels"}
            </h4>
            <p
              className="text-sm"
              style={{ color: theme.colors.textSecondary }}
            >
              {t(
                "Marking this return invoice as DELETED will increase the stock quantity for all products in this invoice, reversing the return. This action cannot be undone.",
              ) ||
                "Marking this return invoice as DELETED will increase the stock quantity for all products in this invoice, reversing the return. This action cannot be undone."}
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
            {t("Return Invoice Details") || "Return Invoice Details"}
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
                {t("Barcode") || "Barcode"}
              </p>
              <p className="font-semibold" style={{ color: theme.colors.text }}>
                {invoice.barcode}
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
                style={{ color: theme.colors.error }}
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

            <div>
              <p style={{ color: theme.colors.textSecondary }}>
                {t("Created Date") || "Created Date"}
              </p>
              <p className="font-semibold" style={{ color: theme.colors.text }}>
                {new Date(invoice.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Return Reason */}
          {invoice.reason && (
            <div
              className="mt-3 p-3 rounded-lg"
              style={{
                backgroundColor: theme.colors.background,
                border: `1px solid ${theme.colors.border}`,
              }}
            >
              <p
                className="text-xs font-semibold mb-1"
                style={{ color: theme.colors.textSecondary }}
              >
                {t("Return Reason") || "Return Reason"}:
              </p>
              <p className="text-sm" style={{ color: theme.colors.text }}>
                {invoice.reason}
              </p>
            </div>
          )}

          {/* Items List */}
          {invoice.invoiceItems && invoice.invoiceItems.length > 0 && (
            <div className="mt-4">
              <p
                className="font-semibold mb-2"
                style={{ color: theme.colors.text }}
              >
                {t("Products - Stock will increase by") ||
                  "Products - Stock will increase by"}
                :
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
                    <div>
                      <span
                        className="text-sm font-medium"
                        style={{ color: theme.colors.text }}
                      >
                        {item.product?.name || "N/A"}
                      </span>
                      <p
                        className="text-xs"
                        style={{ color: theme.colors.textSecondary }}
                      >
                        Unit Cost: ${parseFloat(item.unitCost).toFixed(2)} •
                        Total: ${parseFloat(item.totalCost).toFixed(2)}
                      </p>
                    </div>
                    <span
                      className="text-sm font-semibold"
                      style={{ color: theme.colors.success }}
                    >
                      +{item.quantity} units
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Impact Warning */}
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
              className="font-semibold mb-1"
              style={{ color: theme.colors.error }}
            >
              {t("Important: Irreversible Action") ||
                "Important: Irreversible Action"}
            </h4>
            <p
              className="text-sm"
              style={{ color: theme.colors.textSecondary }}
            >
              {t(
                "Once marked as DELETED, the stock quantities will be increased and this action cannot be reversed.",
              ) ||
                "Once marked as DELETED, the stock quantities will be increased and this action cannot be reversed."}
            </p>
          </div>
        </div>

        {/* Confirmation Checkbox */}
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="confirm"
            checked={isConfirmed}
            onChange={(e) => setIsConfirmed(e.target.checked)}
            className="mt-1 w-4 h-4 cursor-pointer"
            style={{
              accentColor: theme.colors.error,
            }}
          />
          <label
            htmlFor="confirm"
            className="text-sm cursor-pointer"
            style={{ color: theme.colors.text }}
          >
            {t(
              "I understand that this will increase stock levels and reverse the return. This action cannot be undone.",
            ) ||
              "I understand that this will increase stock levels and reverse the return. This action cannot be undone."}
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
