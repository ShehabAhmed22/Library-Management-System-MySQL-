import {
  Package,
  Users,
  BarChart3,
  Settings,
  FileText,
  ChevronLeft,
  ChevronRight,
  Tag,
  Receipt,
  BadgeCent,
  UsersRound,
  RotateCcw,
  BadgePoundSterling,
  ReceiptPoundSterling,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

// Context
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";

const Sidebar = ({ isOpen, onToggle }) => {
  const location = useLocation();
  const { theme } = useTheme();
  const { t, isRTL } = useLanguage();
  const { currentUser } = useAuth();

  // Navigation items based on user role
  const getNavigationItems = () => {
    const baseItems = [
      {
        icon: BadgePoundSterling,
        label: t("POS") || "POS",
        path: "/admin/pos",
        roles: ["ADMIN", "CASHIER"],
      },
      {
        icon: ReceiptPoundSterling,
        label: t("Sale-Invoices") || "Sale-Invoices",
        path: "/admin/sale-invoices",
        roles: ["ADMIN", "CASHIER"],
      },
      {
        icon: FileText,
        label: t("Orders") || "Orders",
        path: "/admin/orders",
        roles: ["ADMIN", "CASHIER"],
      },
      {
        icon: Users,
        label: t("Customers") || "Customers",
        path: "/admin/customers",
        roles: ["ADMIN", "CASHIER"],
      },
      {
        icon: UsersRound,
        label: t("Suppliers") || "Suppliers",
        path: "/admin/suppliers",
        roles: ["ADMIN", "CASHIER"],
      },
      {
        icon: Receipt,
        label: t("Purchase-Invoices") || "Purchase-Invoices",
        path: "/admin/purchase-invoices",
        roles: ["ADMIN", "CASHIER"],
      },
      {
        icon: RotateCcw,
        label: t("Return-Invoices") || "Return-Invoices",
        path: "/admin/return-invoices",
        roles: ["ADMIN", "CASHIER"],
      },

      {
        icon: Tag,
        label: t("Categories") || "Categories",
        path: "/admin/categories",
        roles: ["ADMIN", "CASHIER"],
      },
      {
        icon: Package,
        label: t("Products") || "Products",
        path: "/admin/products",
        roles: ["ADMIN", "CASHIER"],
      },
      {
        icon: BadgeCent,
        label: t("Discounts") || "Discounts",
        path: "/admin/discounts",
        roles: ["ADMIN", "CASHIER"],
      },
      {
        icon: BarChart3,
        label: t("Reports") || "Reports",
        path: "/admin/reports",
        roles: ["ADMIN", "CASHIER"],
      },
      {
        icon: Settings,
        label: t("Settings") || "Settings",
        path: "/settings",
        roles: ["ADMIN", "CASHIER"],
      },
    ];

    // Filter items based on user role
    if (!currentUser) return baseItems;

    return baseItems.filter((item) => item.roles.includes(currentUser.role));
  };

  const navigationItems = getNavigationItems();

  const isActive = (path) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={`
        fixed top-16 bottom-0 z-30
        transition-all duration-300 ease-in-out
        ${isRTL ? "right-0" : "left-0"}
        ${isOpen ? "w-64" : "w-20"}
        overflow-y-auto
      `}
      style={{
        backgroundColor: theme.colors.surface,
        borderRight: isRTL ? "none" : `1px solid ${theme.colors.border}`,
        borderLeft: isRTL ? `1px solid ${theme.colors.border}` : "none",
      }}
    >
      {/* Sidebar Header with Toggle */}
      <div
        className="sticky top-0 z-10 px-4 py-4 flex items-center justify-between"
        style={{
          backgroundColor: theme.colors.surface,
          borderBottom: `1px solid ${theme.colors.border}`,
        }}
      >
        {isOpen && (
          <h2
            className="text-lg font-bold transition-opacity duration-300"
            style={{ color: theme.colors.text }}
          >
            {t("Al Rayyan") || "Al Rayyan"}
          </h2>
        )}

        {/* Toggle button with arrow icons */}
        <button
          onClick={onToggle}
          className={`p-2 rounded-lg transition-all duration-200 hover:scale-110 ${!isOpen ? "mx-auto" : ""}`}
          style={{
            backgroundColor: theme.colors.primary,
            color: "#ffffff",
          }}
          aria-label={isOpen ? "Collapse Sidebar" : "Expand Sidebar"}
        >
          {isOpen ? (
            isRTL ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <ChevronLeft className="w-5 h-5" />
            )
          ) : isRTL ? (
            <ChevronLeft className="w-5 h-5" />
          ) : (
            <ChevronRight className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Navigation Items */}
      <nav className="px-3 py-4 space-y-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg
                transition-all duration-200
                group relative overflow-hidden
                ${!isOpen ? "justify-center" : ""}
              `}
              style={{
                backgroundColor: active ? theme.colors.primary : "transparent",
                color: active ? "#ffffff" : theme.colors.text,
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.backgroundColor =
                    theme.colors.surfaceHover;
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.backgroundColor = "transparent";
                }
              }}
              title={!isOpen ? item.label : ""}
            >
              {/* Active Indicator */}
              {active && isOpen && (
                <div
                  className={`absolute top-0 bottom-0 w-1 ${isRTL ? "right-0" : "left-0"}`}
                  style={{
                    backgroundColor: "#ffffff",
                  }}
                />
              )}

              <Icon
                className={`w-5 h-5 transition-transform duration-200 flex-shrink-0 ${
                  active ? "scale-110" : "group-hover:scale-110"
                }`}
              />

              {isOpen && (
                <span className="text-sm font-medium flex-1 whitespace-nowrap">
                  {item.label}
                </span>
              )}

              {/* Hover effect */}
              {!active && (
                <div
                  className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${isRTL ? "translate-x-full" : "-translate-x-full"} group-hover:translate-x-0`}
                  style={{
                    background: `linear-gradient(to ${isRTL ? "left" : "right"}, transparent, ${theme.colors.primary}15)`,
                  }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      {isOpen && (
        <div
          className="px-4 py-3 text-center"
          style={{
            borderTop: `1px solid ${theme.colors.border}`,
          }}
        >
          <p className="text-xs" style={{ color: theme.colors.textMuted }}>
            {t("version") || "Version"} 1.0.0
          </p>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
