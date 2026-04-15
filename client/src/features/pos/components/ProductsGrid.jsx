import { useState, useEffect } from "react";
import { Loader2, AlertCircle, AlertTriangle, Plus } from "lucide-react";

// React-Query && Context
import { useGetProducts } from "../../../store/product/product.slice";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "react-hot-toast";

export default function ProductsGrid({
  selectedCategory,
  searchQuery,
  onAddToCart,
  cart,
  refreshTrigger,
}) {
  const { t } = useLanguage();
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.length >= 2 || searchQuery.length === 0) {
        setDebouncedSearch(searchQuery);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch products - refreshTrigger will cause refetch
  const {
    data: productsData,
    isLoading,
    refetch,
  } = useGetProducts(1, 100, debouncedSearch, selectedCategory, refreshTrigger);

  // Refetch when refreshTrigger changes
  useEffect(() => {
    if (refreshTrigger > 0) {
      refetch();
    }
  }, [refreshTrigger, refetch]);

  const handleAddToCart = (product) => {
    // Check if product is out of stock
    if (product.stockQuantity === 0) {
      toast.error(t("Out of stock") || "Out of stock");
      return;
    }

    // Check if product is already in cart
    const cartItem = cart.find((item) => item.id === product.id);
    if (cartItem) {
      // Check if adding one more would exceed stock
      if (cartItem.quantity >= product.stockQuantity) {
        toast.error(
          `${t("Maximum stock is") || "Maximum stock is"} ${product.stockQuantity}`,
        );
        return;
      }
    }

    onAddToCart(product);
    toast.success(t("Added to cart") || "Added to cart");
  };

  // Get remaining stock for a product
  const getRemainingStock = (product) => {
    const cartItem = cart.find((item) => item.id === product.id);
    if (!cartItem) return product.stockQuantity;
    return product.stockQuantity - cartItem.quantity;
  };

  return (
    <div className="flex-1 overflow-y-auto p-2 sm:p-3 lg:p-4">
      {isLoading ? (
        <div className="flex justify-center items-center h-full">
          <Loader2
            size={32}
            className="sm:w-10 sm:h-10 animate-spin"
            style={{ color: "#2563eb" }}
          />
        </div>
      ) : productsData?.data && productsData.data.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-2 sm:gap-3">
          {productsData.data.map((product) => {
            const remainingStock = getRemainingStock(product);
            const isOutOfStock = remainingStock === 0;
            const isLowStock = remainingStock > 0 && remainingStock < 10;

            return (
              <button
                key={product.id}
                onClick={() => handleAddToCart(product)}
                disabled={isOutOfStock}
                className={`group relative rounded-lg sm:rounded-xl border-2 overflow-hidden transition-all duration-200 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed ${
                  isOutOfStock ? "border-red-200" : "border-gray-200"
                }`}
                style={{
                  backgroundColor: isOutOfStock ? "#fef2f2" : "#ffffff",
                }}
              >
                {/* Product Image */}
                {product.proudctImg && (
                  <div className="w-full h-24 sm:h-28 lg:h-32 overflow-hidden bg-gray-100">
                    <img
                      src={product.proudctImg}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </div>
                )}

                {/* Product Card Content */}
                <div className="p-2 sm:p-2.5 lg:p-3">
                  {/* Product Name */}
                  <h3
                    className="text-[11px] sm:text-xs lg:text-sm font-semibold mb-1.5 sm:mb-2 line-clamp-2 text-left min-h-[2rem] sm:min-h-[2.5rem]"
                    style={{ color: "#111827" }}
                  >
                    {product.name}
                  </h3>

                  {/* Price Section */}
                  <div className="mb-1.5 sm:mb-2">
                    {product.hasDiscount ? (
                      <div className="flex flex-col gap-0.5 sm:gap-1">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <span
                            className="text-sm sm:text-base lg:text-lg font-bold"
                            style={{ color: "#10b981" }}
                          >
                            {parseFloat(product.finalPrice).toFixed(2)}{" "}
                            {t("EGP") || "EGP"}
                          </span>
                          <span
                            className="text-[10px] sm:text-xs line-through"
                            style={{ color: "#9ca3af" }}
                          >
                            {parseFloat(product.originalPrice).toFixed(2)}
                          </span>
                        </div>
                        <div
                          className="text-[10px] sm:text-xs"
                          style={{ color: "#10b981" }}
                        >
                          {t("Save") || "Save"}{" "}
                          {(
                            parseFloat(product.originalPrice) -
                            parseFloat(product.finalPrice)
                          ).toFixed(2)}{" "}
                          {t("EGP") || "EGP"}
                        </div>
                      </div>
                    ) : (
                      <span
                        className="text-sm sm:text-base lg:text-lg font-bold"
                        style={{ color: "#111827" }}
                      >
                        {parseFloat(product.price).toFixed(2)} {t("$") || "$"}
                      </span>
                    )}
                  </div>

                  {/* Stock Info */}
                  <div
                    className={`text-[10px] sm:text-xs font-medium ${
                      remainingStock === 0
                        ? "text-red-600"
                        : remainingStock < 10
                          ? "text-orange-600"
                          : "text-green-600"
                    }`}
                  >
                    {t("Available") || "Available"}: {remainingStock}
                  </div>

                  {/* Discount Badge - Top Right */}
                  {product.hasDiscount && product.discount && (
                    <div
                      className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-white text-[10px] sm:text-xs font-bold shadow-md"
                      style={{ backgroundColor: "#ef4444" }}
                    >
                      {product.discount.type === "PERCENTAGE"
                        ? `-${product.discount.value}%`
                        : `-${parseFloat(product.discount.value).toFixed(1)} ${t("$") || "$"}`}
                    </div>
                  )}

                  {/* Out of Stock Badge - Top Left */}
                  {isOutOfStock && (
                    <div className="absolute top-1.5 sm:top-2 left-1.5 sm:left-2 flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full bg-red-100 text-red-700 text-[10px] sm:text-xs font-bold">
                      <AlertTriangle size={10} className="sm:w-3 sm:h-3" />
                      <span>{t("Out") || "Out"}</span>
                    </div>
                  )}

                  {/* Low Stock Warning */}
                  {!isOutOfStock && isLowStock && (
                    <div
                      className="absolute left-1.5 sm:left-2 flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full bg-orange-100 text-orange-700 text-[10px] sm:text-xs font-medium"
                      style={{
                        top:
                          product.hasDiscount && product.discount
                            ? "2.5rem"
                            : "0.5rem",
                      }}
                    >
                      <AlertCircle size={10} className="sm:w-3 sm:h-3" />
                      <span>{t("Low") || "Low"}</span>
                    </div>
                  )}
                </div>

                {/* Hover Overlay */}
                {!isOutOfStock && (
                  <div className="absolute inset-0 bg-blue-600 bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200 flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <div
                        className="px-2.5 sm:px-3 lg:px-4 py-1.5 sm:py-2 rounded-lg text-white font-medium flex items-center gap-1.5 sm:gap-2"
                        style={{ backgroundColor: "#2563eb" }}
                      >
                        <Plus size={14} className="sm:w-4 sm:h-4" />
                      </div>
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-full">
          <AlertCircle
            size={48}
            className="sm:w-16 sm:h-16 mb-3 sm:mb-4"
            style={{ color: "#9ca3af", opacity: 0.5 }}
          />
          <p
            className="text-sm sm:text-base lg:text-lg font-medium"
            style={{ color: "#6b7280" }}
          >
            {t("No products found") || "No products found"}
          </p>
        </div>
      )}
    </div>
  );
}
