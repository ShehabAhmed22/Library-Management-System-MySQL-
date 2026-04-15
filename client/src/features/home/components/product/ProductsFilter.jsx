import { X, Filter } from "lucide-react";
import { useState } from "react";

// Components
import { DataLoader } from "../../../../components/loading/DataLoader";

// React-Query && Context
import { useGetCategories } from "../../../../store/category/category.slice";
import { useTheme } from "../../../../context/ThemeContext";
import { useLanguage } from "../../../../context/LanguageContext";

export default function ProductsFilter({
  selectedCategory,
  onCategoryChange,
  isMobileFilterOpen,
  onCloseMobileFilter,
}) {
  const { theme } = useTheme();
  const { isRTL, t } = useLanguage();

  const { data: categoriesData, isLoading } = useGetCategories(1, 100);

  const categories = categoriesData?.data || [];

  return (
    <>
      {/* Horizontal Scroll Filter for Mobile/Tablet (md and below) */}
      <div className="lg:hidden mb-4">
        {isLoading ? (
          <DataLoader
            message={t("loadingCategories") || "Loading categories..."}
          />
        ) : (
          <div className="overflow-x-auto scrollbar-hide">
            <div className="flex gap-3 px-4 pb-2">
              {/* All Products Circle */}
              <button
                onClick={() => onCategoryChange("")}
                className="flex-shrink-0 flex flex-col items-center gap-2 transition-all duration-300"
              >
                <div
                  className={`
                    w-16 h-16 rounded-full flex items-center justify-center
                    ${selectedCategory === "" ? "ring-2" : ""}
                  `}
                  style={{
                    backgroundColor:
                      selectedCategory === ""
                        ? theme.colors.primary
                        : theme.colors.background,
                    color:
                      selectedCategory === "" ? "white" : theme.colors.text,
                    ringColor: theme.colors.primary,
                    border: `2px solid ${
                      selectedCategory === ""
                        ? theme.colors.primary
                        : theme.colors.border
                    }`,
                  }}
                >
                  <Filter size={24} />
                </div>
                <span
                  className={`text-xs text-center max-w-[70px] truncate ${
                    selectedCategory === "" ? "font-semibold" : ""
                  }`}
                  style={{
                    color:
                      selectedCategory === ""
                        ? theme.colors.primary
                        : theme.colors.text,
                  }}
                >
                  {t("all") || "All"}
                </span>
              </button>

              {/* Category Circles */}
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => onCategoryChange(category.id)}
                  className="flex-shrink-0 flex flex-col items-center gap-2 transition-all duration-300"
                >
                  <div
                    className={`
                      w-16 h-16 rounded-full overflow-hidden
                      ${selectedCategory === category.id ? "ring-2" : ""}
                    `}
                    style={{
                      backgroundColor: theme.colors.background,
                      ringColor: theme.colors.primary,
                      border: `2px solid ${
                        selectedCategory === category.id
                          ? theme.colors.primary
                          : theme.colors.border
                      }`,
                    }}
                  >
                    {category.catImg ? (
                      <img
                        src={category.catImg}
                        alt={category.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center text-lg font-bold"
                        style={{
                          backgroundColor: theme.colors.surface,
                          color: theme.colors.text,
                        }}
                      >
                        {category.name?.charAt(0) || "?"}
                      </div>
                    )}
                  </div>
                  <span
                    className={`text-xs text-center max-w-[70px] truncate ${
                      selectedCategory === category.id ? "font-semibold" : ""
                    }`}
                    style={{
                      color:
                        selectedCategory === category.id
                          ? theme.colors.primary
                          : theme.colors.text,
                    }}
                  >
                    {category.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Desktop Sidebar (lg and above) */}
      <div
        className="hidden lg:block lg:sticky top-0 h-auto w-full overflow-y-auto"
        style={{
          backgroundColor: theme.colors.surface,
          borderRight: isRTL ? "none" : `1px solid ${theme.colors.border}`,
          borderLeft: isRTL ? `1px solid ${theme.colors.border}` : "none",
        }}
      >
        <div className="p-4">
          {/* Desktop Header */}
          <h2
            className="text-lg font-bold mb-4"
            style={{ color: theme.colors.text }}
          >
            {t("categories") || "Categories"}
          </h2>

          {/* Categories List */}
          {isLoading ? (
            <DataLoader
              message={t("loadingCategories") || "Loading categories..."}
            />
          ) : (
            <div className="space-y-2">
              {/* All Products */}
              <button
                onClick={() => onCategoryChange("")}
                className={`
                  w-full text-${isRTL ? "right" : "left"} px-4 py-3 rounded-lg
                  transition-all duration-300
                  ${selectedCategory === "" ? "font-semibold" : ""}
                `}
                style={{
                  backgroundColor:
                    selectedCategory === ""
                      ? theme.colors.primary
                      : theme.colors.background,
                  color: selectedCategory === "" ? "white" : theme.colors.text,
                }}
                onMouseEnter={(e) => {
                  if (selectedCategory !== "") {
                    e.currentTarget.style.backgroundColor =
                      theme.colors.surfaceHover;
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedCategory !== "") {
                    e.currentTarget.style.backgroundColor =
                      theme.colors.background;
                  }
                }}
              >
                {t("allProducts") || "All Products"}
              </button>

              {/* Category Items */}
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => onCategoryChange(category.id)}
                  className={`
                    w-full text-${isRTL ? "right" : "left"} px-4 py-3 rounded-lg
                    transition-all duration-300 flex items-center gap-3
                    ${selectedCategory === category.id ? "font-semibold" : ""}
                  `}
                  style={{
                    backgroundColor:
                      selectedCategory === category.id
                        ? theme.colors.primary
                        : theme.colors.background,
                    color:
                      selectedCategory === category.id
                        ? "white"
                        : theme.colors.text,
                  }}
                  onMouseEnter={(e) => {
                    if (selectedCategory !== category.id) {
                      e.currentTarget.style.backgroundColor =
                        theme.colors.surfaceHover;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedCategory !== category.id) {
                      e.currentTarget.style.backgroundColor =
                        theme.colors.background;
                    }
                  }}
                >
                  {category.catImg && (
                    <img
                      src={category.catImg}
                      alt={category.name}
                      className="w-8 h-8 rounded object-cover"
                    />
                  )}
                  <span>{category.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add this CSS to your global styles or component */}
      <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </>
  );
}
