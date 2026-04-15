import { Heart, ShoppingCart, Tag, Clock, Infinity } from "lucide-react";

// React-Query && Context
import { useToggleFavourite } from "../../../../store/product/product.slice";
import { useCart } from "../../../../context/CartContext";
import { useAuth } from "../../../../context/AuthContext";
import { useTheme } from "../../../../context/ThemeContext";
import { useLanguage } from "../../../../context/LanguageContext";
import toast from "react-hot-toast";

export default function ProductCard({ product }) {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const { currentUser } = useAuth();
  const { addToCart, isInCart } = useCart();

  const toggleFavourite = useToggleFavourite();

  const handleToggleFavourite = async (e) => {
    e.stopPropagation();

    if (!currentUser) {
      toast.error(
        t("pleaseLoginToAddFavorites") || "Please login to add favorites",
      );
      return;
    }

    try {
      await toggleFavourite.mutateAsync(product.id);
    } catch (error) {
      console.error("Error toggling favourite:", error);
    }
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(product, 1);
  };

  // Format date AND time helper function
  const formatDateTime = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const discount = product.discount;

  // Determine discount period display type
  // "forever"      → both startDate and endDate are null
  // "from_only"    → has startDate but no endDate
  // "range"        → has both startDate and endDate
  // "until_only"   → no startDate but has endDate
  const getDiscountPeriodType = () => {
    if (!discount) return null;
    const { startDate, endDate } = discount;
    if (!startDate && !endDate) return "forever";
    if (startDate && !endDate) return "from_only";
    if (!startDate && endDate) return "until_only";
    return "range";
  };

  const discountPeriodType = getDiscountPeriodType();

  // Check if there is ANY non-empty content to show inside the red discount box
  const hasDiscountBoxContent =
    product.hasDiscount &&
    discount &&
    (discount.description || discountPeriodType); // period type is always set when discount exists

  const isOutOfStock = product.stockQuantity <= 0;
  const inCart = isInCart(product.id);

  return (
    <div
      className="rounded-lg overflow-hidden shadow-md transition-all duration-300 hover:shadow-xl"
      style={{
        backgroundColor: theme.colors.surface,
        border: `1px solid ${theme.colors.border}`,
      }}
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden group">
        <img
          src={
            product.proudctImg ||
            "https://via.placeholder.com/400x400?text=No+Image"
          }
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
        />

        {/* Discount Badge */}
        {product.hasDiscount && discount && (
          <div
            className="absolute top-2 left-2 px-2 py-1 rounded-md flex items-center gap-1"
            style={{
              backgroundColor: theme.colors.error,
              color: "white",
            }}
          >
            <Tag size={14} />
            <span className="text-xs font-bold">
              {discount.type === "PERCENTAGE"
                ? `-${discount.value}%`
                : `-${discount.value} ${t("EGP") || "EGP"}`}
            </span>
          </div>
        )}

        {/* Out of Stock Badge */}
        {isOutOfStock && (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.7)",
            }}
          >
            <span className="text-white font-bold text-lg">
              {t("outOfStock") || "Out of Stock"}
            </span>
          </div>
        )}

        {/* Favorite Button */}
        {currentUser && (
          <button
            onClick={handleToggleFavourite}
            disabled={toggleFavourite.isPending}
            className="absolute top-2 right-2 p-2 rounded-full transition-all duration-300"
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.9)",
            }}
          >
            <Heart
              size={20}
              fill={product.isLiked ? theme.colors.error : "none"}
              style={{
                color: product.isLiked ? theme.colors.error : "#F2C3BB",
              }}
            />
          </button>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4">
        {/* Category */}
        <p className="text-xs mb-1" style={{ color: theme.colors.textMuted }}>
          {product.category?.name}
        </p>

        {/* Name */}
        <h3
          className="font-semibold mb-2 line-clamp-2"
          style={{ color: theme.colors.text }}
        >
          {product.name}
        </h3>

        {/* Description */}
        {product.description && (
          <p
            className="text-sm mb-3 line-clamp-2"
            style={{ color: theme.colors.textSecondary }}
          >
            {product.description}
          </p>
        )}

        {/* ── Discount Info Box ── only renders if there's anything non-empty to show */}
        {hasDiscountBoxContent && discountPeriodType !== "forever" && (
          <div
            className="mb-3 p-2 rounded-lg"
            style={{
              backgroundColor: theme.colors.error + "15",
              border: `2px solid ${theme.colors.error}`,
            }}
          >
            {discount.description && (
              <p
                className="text-xs font-medium mb-1"
                style={{ color: theme.colors.error }}
              >
                {discount.description}
              </p>
            )}

            <div
              className="flex items-start gap-1 text-xs"
              style={{ color: theme.colors.textSecondary }}
            >
              <Clock size={12} style={{ marginTop: 1, flexShrink: 0 }} />

              <span>
                {discountPeriodType === "from_only" && (
                  <>
                    {t("from") || "From"}:{" "}
                    <strong>{formatDateTime(discount.startDate)}</strong>
                    {" — "}
                    <span
                      style={{ color: theme.colors.error, fontWeight: 600 }}
                    >
                      {t("noEndDate") || "No end date"}
                    </span>
                  </>
                )}

                {discountPeriodType === "until_only" && (
                  <>
                    {t("until") || "Until"}:{" "}
                    <strong>{formatDateTime(discount.endDate)}</strong>
                  </>
                )}

                {discountPeriodType === "range" && (
                  <>
                    {t("from") || "From"}:{" "}
                    <strong>{formatDateTime(discount.startDate)}</strong>
                    {" | "}
                    {t("to") || "To"}:{" "}
                    <strong>{formatDateTime(discount.endDate)}</strong>
                  </>
                )}
              </span>
            </div>
          </div>
        )}

        {/* Price Section */}
        <div className="flex items-center gap-2 mb-3">
          {product.hasDiscount ? (
            <>
              <span
                className="text-lg font-bold"
                style={{ color: theme.colors.primary }}
              >
                {product.finalPrice} {t("EGP") || "EGP"}
              </span>
              <span
                className="text-sm line-through"
                style={{ color: theme.colors.textMuted }}
              >
                {product.originalPrice} {t("EGP") || "EGP"}
              </span>
            </>
          ) : (
            <span
              className="text-lg font-bold"
              style={{ color: theme.colors.primary }}
            >
              {product.finalPrice} {t("EGP") || "EGP"}
            </span>
          )}
        </div>

        {/* Stock Info */}
        <p
          className="text-xs mb-3"
          style={{
            color: isOutOfStock
              ? theme.colors.error
              : product.stockQuantity < 10
                ? theme.colors.warning
                : theme.colors.success,
          }}
        >
          {isOutOfStock
            ? t("outOfStock") || "Out of Stock"
            : `${product.stockQuantity} ${t("inStock") || "in stock"}`}
        </p>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="w-full py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            backgroundColor: inCart
              ? theme.colors.success
              : theme.colors.primary,
            color: "white",
          }}
          onMouseEnter={(e) => {
            if (!isOutOfStock) {
              e.currentTarget.style.backgroundColor = inCart
                ? theme.colors.success
                : theme.colors.primaryHover || theme.colors.primary;
            }
          }}
          onMouseLeave={(e) => {
            if (!isOutOfStock) {
              e.currentTarget.style.backgroundColor = inCart
                ? theme.colors.success
                : theme.colors.primary;
            }
          }}
        >
          <ShoppingCart size={18} />
          <span className="font-medium">
            {inCart
              ? t("inCart") || "In Cart"
              : t("addToCart") || "Add to Cart"}
          </span>
        </button>
      </div>
    </div>
  );
}
