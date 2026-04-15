import { Trash2, Plus, Minus, ShoppingCart, Tag } from "lucide-react";

// React-Query && Context
import { useCreateSaleInvoice } from "../../../store/saleInvoice/saleInvoice.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "react-hot-toast";

export default function CartSection({
  cart,
  onUpdateCart,
  onRemoveFromCart,
  onClearCart,
  selectedCustomer,
  onPaymentSuccess,
}) {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const createSaleInvoice = useCreateSaleInvoice();

  // Calculate totals
  const calculateTotals = () => {
    let subtotal = 0;
    let totalDiscount = 0;

    cart.forEach((item) => {
      const itemPrice = item.hasDiscount
        ? parseFloat(item.finalPrice)
        : parseFloat(item.price);
      const originalPrice = parseFloat(
        item.hasDiscount ? item.originalPrice : item.price,
      );

      subtotal += originalPrice * item.quantity;

      if (item.hasDiscount) {
        const discountAmount =
          (originalPrice - parseFloat(item.finalPrice)) * item.quantity;
        totalDiscount += discountAmount;
      }
    });

    const total = subtotal - totalDiscount;

    return {
      subtotal: subtotal.toFixed(2),
      discount: totalDiscount.toFixed(2),
      total: total.toFixed(2),
      itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    };
  };

  const totals = calculateTotals();

  // Handlers
  const handleQuantityChange = (productId, newQuantity) => {
    const item = cart.find((i) => i.id === productId);
    if (item && newQuantity > 0 && newQuantity <= item.stockQuantity) {
      onUpdateCart(productId, newQuantity);
    } else if (newQuantity > item.stockQuantity) {
      toast.error(
        `${t("Maximum stock is") || "Maximum stock is"} ${item.stockQuantity}`,
      );
    }
  };

  const handlePay = async () => {
    if (cart.length === 0) {
      toast.error(t("Cart is empty") || "Cart is empty");
      return;
    }

    try {
      const invoiceData = {
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
      };

      // Handle customer data properly
      if (selectedCustomer) {
        if (selectedCustomer.isNew) {
          // Send new customer data to be created
          invoiceData.customer = {
            name: selectedCustomer.name || null,
            phone: selectedCustomer.phone || null,
            age: selectedCustomer.age || null,
          };
        } else {
          // Send existing customer ID (UUID string)
          invoiceData.customerId = selectedCustomer.id;
        }
      }

      await createSaleInvoice.mutateAsync(invoiceData);
      toast.success(
        t("Sale completed successfully!") || "Sale completed successfully!",
      );

      if (onPaymentSuccess) {
        onPaymentSuccess();
      }
    } catch (error) {
      toast.error(t("Failed to complete sale") || "Failed to complete sale");
      console.error("Sale error:", error);
    }
  };
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Cart Header */}
      <div
        className="flex-shrink-0 px-3 sm:px-4 lg:px-6 py-2 sm:py-2.5 lg:py-3 flex items-center justify-between border-b"
        style={{ borderColor: theme.colors.border }}
      >
        <div>
          <h3
            className="text-xs sm:text-sm lg:text-base font-semibold"
            style={{ color: theme.colors.text }}
          >
            {t("Cart Items") || "Cart Items"} ({totals.itemCount})
          </h3>
        </div>
        {cart.length > 0 && (
          <button
            onClick={onClearCart}
            className="text-[10px] sm:text-xs lg:text-sm font-medium px-1.5 sm:px-2 lg:px-3 py-0.5 sm:py-1 rounded transition-colors"
            style={{ color: theme.colors.textSecondary }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = theme.colors.surface)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "transparent")
            }
          >
            {t("Clear ALL") || "Clear ALL"}
          </button>
        )}
      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-4 lg:px-6 py-2 sm:py-3 lg:py-4">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
            <ShoppingCart
              size={36}
              className="sm:w-12 sm:h-12 lg:w-16 lg:h-16 opacity-50"
              style={{ color: theme.colors.textMuted }}
            />
            <p
              className="mt-2 sm:mt-3 lg:mt-4 text-xs sm:text-sm"
              style={{ color: theme.colors.textMuted }}
            >
              {t("Cart is empty") || "Cart is empty"}
            </p>
          </div>
        ) : (
          <div className="space-y-1.5 sm:space-y-2 lg:space-y-3">
            {cart.map((item) => {
              const itemPrice = item.hasDiscount
                ? parseFloat(item.finalPrice)
                : parseFloat(item.price);
              const originalPrice = parseFloat(
                item.hasDiscount ? item.originalPrice : item.price,
              );
              const itemTotal = itemPrice * item.quantity;
              const itemDiscount = item.hasDiscount
                ? (originalPrice - itemPrice) * item.quantity
                : 0;

              return (
                <div
                  key={item.id}
                  className="border rounded-md sm:rounded-lg p-2 sm:p-2.5 lg:p-3"
                  style={{
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.background,
                  }}
                >
                  <div className="flex items-start gap-1.5 sm:gap-2 lg:gap-3">
                    {/* Product Image */}
                    {item.proudctImg && (
                      <div
                        className="w-10 h-10 sm:w-12 sm:h-12 lg:w-16 lg:h-16 flex-shrink-0 rounded-md sm:rounded-lg overflow-hidden"
                        style={{ backgroundColor: theme.colors.surface }}
                      >
                        <img
                          src={item.proudctImg}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      </div>
                    )}

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <h4
                        className="text-[11px] sm:text-xs lg:text-sm font-semibold mb-0.5 sm:mb-1 line-clamp-2"
                        style={{ color: theme.colors.text }}
                      >
                        {item.name}
                      </h4>

                      {/* Price Display */}
                      <div className="mb-1 sm:mb-1.5 lg:mb-2">
                        {item.hasDiscount ? (
                          <div className="flex flex-col gap-0.5 sm:gap-1">
                            <div className="flex items-center gap-1 sm:gap-1.5 lg:gap-2">
                              <span
                                className="text-xs sm:text-sm lg:text-base font-bold"
                                style={{ color: theme.colors.success }}
                              >
                                {itemPrice.toFixed(2)} {t("EGP") || "EGP"}
                              </span>
                              <span
                                className="text-[10px] sm:text-xs line-through"
                                style={{ color: theme.colors.textMuted }}
                              >
                                {originalPrice.toFixed(2)}
                              </span>
                            </div>
                            {item.discount && (
                              <div
                                className="flex items-center gap-0.5 sm:gap-1 text-[10px] sm:text-xs"
                                style={{ color: theme.colors.success }}
                              >
                                <Tag size={10} className="sm:w-3 sm:h-3" />
                                {item.discount.type === "PERCENTAGE"
                                  ? `${item.discount.value}% ${t("off") || "off"}`
                                  : `${parseFloat(item.discount.value).toFixed(1)} ${t("EGP") || "EGP"} ${t("off") || "off"}`}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span
                            className="text-xs sm:text-sm lg:text-base font-bold"
                            style={{ color: theme.colors.text }}
                          >
                            {itemPrice.toFixed(2)} {t("EGP") || "EGP"}
                          </span>
                        )}
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 sm:gap-1.5 lg:gap-2">
                          <button
                            onClick={() =>
                              handleQuantityChange(item.id, item.quantity - 1)
                            }
                            className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 rounded border flex items-center justify-center transition-colors"
                            style={{ borderColor: theme.colors.border }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                theme.colors.surface)
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                "transparent")
                            }
                          >
                            <Minus
                              size={10}
                              className="sm:w-3 sm:h-3"
                              style={{ color: theme.colors.textSecondary }}
                            />
                          </button>

                          <span
                            className="w-5 sm:w-6 lg:w-8 text-center text-xs sm:text-sm font-semibold"
                            style={{ color: theme.colors.text }}
                          >
                            {item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              handleQuantityChange(item.id, item.quantity + 1)
                            }
                            disabled={item.quantity >= item.stockQuantity}
                            className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 rounded border flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{ borderColor: theme.colors.border }}
                            onMouseEnter={(e) => {
                              if (item.quantity < item.stockQuantity) {
                                e.currentTarget.style.backgroundColor =
                                  theme.colors.surface;
                              }
                            }}
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                "transparent")
                            }
                          >
                            <Plus
                              size={10}
                              className="sm:w-3 sm:h-3"
                              style={{ color: theme.colors.textSecondary }}
                            />
                          </button>
                        </div>

                        <div
                          className="text-[10px] sm:text-xs"
                          style={{ color: theme.colors.textSecondary }}
                        >
                          {t("Stock") || "Stock"}: {item.stockQuantity}
                        </div>
                      </div>

                      {/* Item Total */}
                      <div
                        className="flex items-center justify-between mt-1 sm:mt-1.5 lg:mt-2 pt-1 sm:pt-1.5 lg:pt-2 border-t"
                        style={{ borderColor: theme.colors.border }}
                      >
                        <div className="flex flex-col">
                          <span
                            className="text-xs sm:text-sm font-bold"
                            style={{ color: theme.colors.text }}
                          >
                            {itemTotal.toFixed(2)} {t("$") || "$"}
                          </span>
                          {itemDiscount > 0 && (
                            <span
                              className="text-[10px] sm:text-xs"
                              style={{ color: theme.colors.success }}
                            >
                              {t("Saved") || "Saved"}: {itemDiscount.toFixed(2)}{" "}
                              {t("EGP") || "EGP"}
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => onRemoveFromCart(item.id)}
                          className="p-0.5 sm:p-1 rounded transition-colors"
                          style={{ color: theme.colors.error }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.backgroundColor =
                              theme.colors.errorLight)
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.backgroundColor =
                              "transparent")
                          }
                        >
                          <Trash2 size={12} className="sm:w-3.5 sm:h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Section */}
      {cart.length > 0 && (
        <div
          className="flex-shrink-0 border-t"
          style={{
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.background,
          }}
        >
          {/* Summary */}
          <div className="px-3 sm:px-4 lg:px-6 py-2 sm:py-2.5 lg:py-3 space-y-1 sm:space-y-1.5 lg:space-y-2">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span style={{ color: theme.colors.textSecondary }}>
                {t("Subtotal") || "Subtotal"}:
              </span>
              <span
                className="font-semibold"
                style={{ color: theme.colors.text }}
              >
                {totals.subtotal} {t("EGP") || "EGP"}
              </span>
            </div>

            {parseFloat(totals.discount) > 0 && (
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span style={{ color: theme.colors.success }}>
                  {t("Discount") || "Discount"}:
                </span>
                <span
                  className="font-semibold"
                  style={{ color: theme.colors.success }}
                >
                  -{totals.discount} {t("EGP") || "EGP"}
                </span>
              </div>
            )}

            <div
              className="flex items-center justify-between pt-1 sm:pt-1.5 lg:pt-2 border-t"
              style={{ borderColor: theme.colors.border }}
            >
              <span
                className="text-xs sm:text-sm lg:text-base font-medium"
                style={{ color: theme.colors.textSecondary }}
              >
                {t("Total") || "Total"}:
              </span>
              <span
                className="text-lg sm:text-xl lg:text-2xl font-bold"
                style={{ color: theme.colors.success }}
              >
                {totals.total} {t("EGP") || "EGP"}
              </span>
            </div>
          </div>

          {/* Pay Button */}
          <div className="px-3 sm:px-4 lg:px-6 py-2 sm:py-3 lg:py-4">
            <button
              onClick={handlePay}
              disabled={createSaleInvoice.isLoading}
              className="w-full px-3 sm:px-4 py-2 sm:py-2.5 lg:py-3 rounded-md sm:rounded-lg font-bold text-white transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm lg:text-base"
              style={{ backgroundColor: theme.colors.primary }}
              onMouseEnter={(e) => {
                if (!createSaleInvoice.isLoading) {
                  e.currentTarget.style.backgroundColor =
                    theme.colors.primaryHover;
                }
              }}
              onMouseLeave={(e) => {
                if (!createSaleInvoice.isLoading) {
                  e.currentTarget.style.backgroundColor = theme.colors.primary;
                }
              }}
            >
              {createSaleInvoice.isLoading ? (
                <>
                  <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 lg:w-5 lg:h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  {t("Processing...") || "Processing..."}
                </>
              ) : (
                <>
                  🛒 {t("Pay") || "Pay"} {totals.total} {t("EGP") || "EGP"}
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
