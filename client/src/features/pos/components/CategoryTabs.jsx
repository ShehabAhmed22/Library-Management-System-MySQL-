import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// React-Query && Context
import { useGetCategories } from "../../../store/category/category.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";

export default function CategoryTabs({ selectedCategory, onSelectCategory }) {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const scrollRef = useRef(null);

  const [page, setPage] = useState(1);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);

  // Fetch categories with current page - 6 per page
  const { data: categoriesData, isLoading } = useGetCategories(page, 8, "");

  const currentCategories = categoriesData?.data || [];
  const totalPages = categoriesData?.pagination?.totalPages || 1;

  // Update arrow visibility based on current page
  useEffect(() => {
    setShowLeftArrow(page > 1);
    setShowRightArrow(page < totalPages);
  }, [page, totalPages]);

  // Scroll to start when page changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  }, [page]);

  // Handle left arrow - Go to previous page
  const handleLeftArrow = () => {
    if (page > 1) {
      setPage((prev) => prev - 1);
    }
  };

  // Handle right arrow - Go to next page
  const handleRightArrow = () => {
    if (page < totalPages) {
      setPage((prev) => prev + 1);
    }
  };

  return (
    <div className="relative flex-1 flex items-center gap-1.5 sm:gap-2">
      {/* Left Arrow */}
      {showLeftArrow && (
        <button
          onClick={handleLeftArrow}
          disabled={isLoading}
          className="absolute left-0 z-10 p-1 sm:p-1.5 rounded-md sm:rounded-lg shadow-md border transition-colors disabled:opacity-50"
          style={{
            backgroundColor: theme.colors.background,
            borderColor: theme.colors.border,
          }}
          onMouseEnter={(e) =>
            !isLoading &&
            (e.currentTarget.style.backgroundColor = theme.colors.surfaceHover)
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = theme.colors.background)
          }
        >
          <ChevronLeft
            size={16}
            className="sm:w-[18px] sm:h-[18px]"
            style={{ color: theme.colors.textSecondary }}
          />
        </button>
      )}

      {/* Categories Scroll Container */}
      <div
        ref={scrollRef}
        className="flex-1 flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-hide"
        style={{
          scrollbarWidth: "none",
          paddingLeft: showLeftArrow ? "28px" : "0",
          paddingRight: showRightArrow ? "28px" : "0",
        }}
      >
        {/* All Categories Button */}
        <button
          onClick={() => onSelectCategory("")}
          className="flex-shrink-0 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-md sm:rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap"
          style={{
            backgroundColor:
              selectedCategory === ""
                ? theme.colors.primary
                : theme.colors.surface,
            color:
              selectedCategory === "" ? "#ffffff" : theme.colors.textSecondary,
            boxShadow:
              selectedCategory === "" ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
          }}
          onMouseEnter={(e) => {
            if (selectedCategory !== "") {
              e.currentTarget.style.backgroundColor = theme.colors.surfaceHover;
            }
          }}
          onMouseLeave={(e) => {
            if (selectedCategory !== "") {
              e.currentTarget.style.backgroundColor = theme.colors.surface;
            }
          }}
        >
          {t("All") || "All"}
        </button>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center py-2">
            <div
              className="w-4 h-4 sm:w-6 sm:h-6 border-2 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: theme.colors.primary }}
            ></div>
          </div>
        ) : (
          <>
            {/* Category Items */}
            {currentCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => onSelectCategory(category.id)}
                className="flex-shrink-0 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-md sm:rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap flex items-center gap-1.5 sm:gap-2"
                style={{
                  backgroundColor:
                    selectedCategory === category.id
                      ? theme.colors.primary
                      : theme.colors.surface,
                  color:
                    selectedCategory === category.id
                      ? "#ffffff"
                      : theme.colors.textSecondary,
                  boxShadow:
                    selectedCategory === category.id
                      ? "0 1px 3px rgba(0,0,0,0.1)"
                      : "none",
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
                      theme.colors.surface;
                  }
                }}
              >
                {/* Category Image */}
                {category.catImg && (
                  <div
                    className="w-5 h-5 sm:w-6 sm:h-6 rounded-full overflow-hidden flex-shrink-0"
                    style={{ backgroundColor: theme.colors.background }}
                  >
                    <img
                      src={category.catImg}
                      alt={category.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </div>
                )}
                <span>{category.name}</span>
              </button>
            ))}
          </>
        )}

        {/* Page Indicator */}
        {!isLoading && totalPages > 1 && (
          <div
            className="flex-shrink-0 px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-medium"
            style={{
              backgroundColor: theme.colors.surface,
              color: theme.colors.textSecondary,
            }}
          >
            {page}/{totalPages}
          </div>
        )}
      </div>

      {/* Right Arrow */}
      {showRightArrow && (
        <button
          onClick={handleRightArrow}
          disabled={isLoading}
          className="absolute right-0 z-10 p-1 sm:p-1.5 rounded-md sm:rounded-lg shadow-md border transition-colors disabled:opacity-50"
          style={{
            backgroundColor: theme.colors.background,
            borderColor: theme.colors.border,
          }}
          onMouseEnter={(e) =>
            !isLoading &&
            (e.currentTarget.style.backgroundColor = theme.colors.surfaceHover)
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = theme.colors.background)
          }
        >
          <ChevronRight
            size={16}
            className="sm:w-[18px] sm:h-[18px]"
            style={{ color: theme.colors.textSecondary }}
          />
        </button>
      )}

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
