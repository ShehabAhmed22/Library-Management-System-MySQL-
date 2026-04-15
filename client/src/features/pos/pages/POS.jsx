import { useState } from "react";
import { User } from "lucide-react";

import CategoryTabs from "../components/CategoryTabs";
import ProductsGrid from "../components/ProductsGrid";
import CartSection from "../components/CartSection";
import CustomerModal from "../components/CustomerModal";

// Context
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";

export default function POS() {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // State
  const [selectedCategory, setSelectedCategory] = useState("");
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [refreshProducts, setRefreshProducts] = useState(0);

  // Cart Handlers
  const handleAddToCart = (product) => {
    const existingItem = cart.find((item) => item.id === product.id);

    if (existingItem) {
      if (existingItem.quantity < product.stockQuantity) {
        setCart(
          cart.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          ),
        );
      }
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const handleUpdateCart = (productId, newQuantity) => {
    setCart(
      cart.map((item) =>
        item.id === productId ? { ...item, quantity: newQuantity } : item,
      ),
    );
  };

  const handleRemoveFromCart = (productId) => {
    setCart(cart.filter((item) => item.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handlePaymentSuccess = () => {
    setRefreshProducts((prev) => prev + 1);
    handleClearCart();
    setSelectedCustomer(null);
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col"
      style={{ backgroundColor: theme.colors.surface }}
    >
      {/* Categories & Search - More Compact on Mobile */}
      <div
        className="flex-shrink-0 px-2 sm:px-4 lg:px-6 py-2 sm:py-3 lg:py-4 border-b"
        style={{
          backgroundColor: theme.colors.background,
          borderColor: theme.colors.border,
        }}
      >
        {/* Categories */}
        <div className="flex items-center mb-2 sm:mb-3">
          <CategoryTabs
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </div>

        {/* Search Bar - More Compact */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("Search products...") || "Search products..."}
            className="w-full px-3 sm:px-4 py-2 sm:py-2.5 text-sm border rounded-md sm:rounded-lg outline-none transition-colors"
            style={{
              backgroundColor: theme.colors.background,
              borderColor: theme.colors.border,
              color: theme.colors.text,
            }}
            onFocus={(e) => (e.target.style.borderColor = theme.colors.primary)}
            onBlur={(e) => (e.target.style.borderColor = theme.colors.border)}
          />
        </div>
      </div>

      {/* Main Content - Responsive Layout */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Products Section */}
        <div
          className="w-full lg:w-1/2 flex flex-col overflow-hidden"
          style={{ backgroundColor: theme.colors.background }}
        >
          <ProductsGrid
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            onAddToCart={handleAddToCart}
            cart={cart}
            refreshTrigger={refreshProducts}
          />
        </div>

        {/* Cart Section */}
        <div
          className="w-full lg:w-1/2 flex flex-col border-t lg:border-t-0 lg:border-l"
          style={{
            backgroundColor: theme.colors.background,
            borderColor: theme.colors.border,
            maxHeight: "calc(100vh - 140px)",
          }}
        >
          {/* Customer Selection - More Compact */}
          <div
            className="flex-shrink-0 px-3 sm:px-4 lg:px-6 py-2 sm:py-3 lg:py-4 border-b"
            style={{ borderColor: theme.colors.border }}
          >
            <button
              onClick={() => setShowCustomerModal(true)}
              className="w-full flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 border rounded-md sm:rounded-lg transition-colors"
              style={{
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.surface,
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor =
                  theme.colors.surfaceHover)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = theme.colors.surface)
              }
            >
              <User
                size={16}
                className="sm:w-[18px] sm:h-[18px]"
                style={{ color: theme.colors.textSecondary }}
              />
              <div className="flex-1 text-left">
                <div
                  className="text-[10px] sm:text-xs"
                  style={{ color: theme.colors.textSecondary }}
                >
                  {t("Customer") || "Customer"}
                </div>
                <div
                  className="text-xs sm:text-sm font-medium"
                  style={{ color: theme.colors.text }}
                >
                  {selectedCustomer?.name ||
                    t("Select Customer") ||
                    "Select Customer"}
                </div>
              </div>
            </button>
          </div>

          <CartSection
            cart={cart}
            onUpdateCart={handleUpdateCart}
            onRemoveFromCart={handleRemoveFromCart}
            onClearCart={handleClearCart}
            selectedCustomer={selectedCustomer}
            onPaymentSuccess={handlePaymentSuccess}
          />
        </div>
      </div>

      {/* Customer Modal */}
      <CustomerModal
        isOpen={showCustomerModal}
        onClose={() => setShowCustomerModal(false)}
        onSelectCustomer={(customer) => {
          setSelectedCustomer(customer);
          setShowCustomerModal(false);
        }}
      />
    </div>
  );
}
