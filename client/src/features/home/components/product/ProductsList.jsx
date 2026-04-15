import { useState, useEffect } from "react";
import { Search, ChevronLeft, ChevronRight, Filter } from "lucide-react";

// Components
import { DataLoader } from "../../../../components/loading/DataLoader";
import ProductCard from "./ProductCard";
import ProductsFilter from "./ProductsFilter";

// React-Query && Context
import { useGetProducts } from "../../../../store/product/product.slice";
import { useTheme } from "../../../../context/ThemeContext";
import { useLanguage } from "../../../../context/LanguageContext";

export default function ProductsList() {
  const { theme } = useTheme();
  const { isRTL, t } = useLanguage();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const limit = 12;

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset to first page on search
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  // Reset page when category changes
  useEffect(() => {
    setPage(1);
  }, [selectedCategory]);

  const { data, isLoading, error } = useGetProducts(
    page,
    limit,
    debouncedSearch,
    selectedCategory,
  );

  const products = data?.data || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 };

  const handlePrevPage = () => {
    if (page > 1) {
      setPage(page - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleNextPage = () => {
    if (page < pagination.totalPages) {
      setPage(page + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Sidebar Filter */}
      <div className="lg:w-64 flex-shrink-0">
        <ProductsFilter
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          isMobileFilterOpen={isMobileFilterOpen}
          onCloseMobileFilter={() => setIsMobileFilterOpen(false)}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1">
        {/* Header Section */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
            <h2
              className="text-2xl font-bold"
              style={{ color: theme.colors.text }}
            >
              {t("products") || "Products"}
            </h2>

            {/* Mobile Filter Button */}
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden px-4 py-2 rounded-lg flex items-center gap-2"
              style={{
                backgroundColor: theme.colors.primary,
                color: "white",
              }}
            >
              <Filter size={18} />
              {t("filters") || "Filters"}
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search
              className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? "right-3" : "left-3"}`}
              size={20}
              style={{ color: theme.colors.textMuted }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("searchProducts") || "Search products..."}
              className={`w-full ${isRTL ? "pr-10 pl-4" : "pl-10 pr-4"} py-3 rounded-lg outline-none transition-all duration-300`}
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
                color: theme.colors.text,
              }}
              onFocus={(e) => {
                e.target.style.borderColor = theme.colors.primary;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = theme.colors.border;
              }}
            />
          </div>

          {/* Results Count */}
          <p
            className="text-sm mt-2"
            style={{ color: theme.colors.textSecondary }}
          >
            {pagination.total} {t("productsFound") || "products found"}
          </p>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <DataLoader message={t("loadingProducts") || "Loading products..."} />
        ) : error ? (
          <div
            className="text-center py-12 rounded-lg"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${theme.colors.border}`,
            }}
          >
            <p style={{ color: theme.colors.error }}>
              {t("errorLoadingProducts") || "Error loading products"}
            </p>
          </div>
        ) : products.length === 0 ? (
          <div
            className="text-center py-12 rounded-lg"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${theme.colors.border}`,
            }}
          >
            <p style={{ color: theme.colors.textSecondary }}>
              {t("noProductsFound") || "No products found"}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-8">
                <button
                  onClick={handlePrevPage}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: theme.colors.surface,
                    border: `1px solid ${theme.colors.border}`,
                    color: theme.colors.text,
                  }}
                  onMouseEnter={(e) => {
                    if (page !== 1) {
                      e.currentTarget.style.backgroundColor =
                        theme.colors.surfaceHover;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (page !== 1) {
                      e.currentTarget.style.backgroundColor =
                        theme.colors.surface;
                    }
                  }}
                >
                  {isRTL ? (
                    <ChevronRight size={20} />
                  ) : (
                    <ChevronLeft size={20} />
                  )}
                  {t("previous") || "Previous"}
                </button>

                <span style={{ color: theme.colors.text }}>
                  {t("page") || "Page"} {page} {t("of") || "of"}{" "}
                  {pagination.totalPages}
                </span>

                <button
                  onClick={handleNextPage}
                  disabled={page === pagination.totalPages}
                  className="px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: theme.colors.surface,
                    border: `1px solid ${theme.colors.border}`,
                    color: theme.colors.text,
                  }}
                  onMouseEnter={(e) => {
                    if (page !== pagination.totalPages) {
                      e.currentTarget.style.backgroundColor =
                        theme.colors.surfaceHover;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (page !== pagination.totalPages) {
                      e.currentTarget.style.backgroundColor =
                        theme.colors.surface;
                    }
                  }}
                >
                  {t("next") || "Next"}
                  {isRTL ? (
                    <ChevronLeft size={20} />
                  ) : (
                    <ChevronRight size={20} />
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
