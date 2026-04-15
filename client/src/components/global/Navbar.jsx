import { useState } from "react";
import {
  Menu,
  X,
  Sun,
  Moon,
  Palette,
  Globe,
  LogOut,
  User,
  ChevronDown,
  ShoppingCart,
  Bell,
} from "lucide-react";
import { Link, NavLink } from "react-router-dom";

// LOGO
import Logo from "../../assets/logo.jpeg";

// Context
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import { useCart } from "../../context/CartContext";

// React Query
import { useGetUnreadCount } from "../../store/notification/notification.slice";

function Navbar() {
  const { currentUser, logout } = useAuth();
  const {
    currentTheme,
    themes: availableThemes,
    changeTheme,
    theme,
  } = useTheme();
  const { currentLanguage, changeLanguage, t, isRTL } = useLanguage();
  const { getCartTotals } = useCart();

  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Get actual cart items count
  const { totalItems: cartItemsCount } = getCartTotals();

  // Get unread notifications count
  const { data: unreadCountData } = useGetUnreadCount();
  const unreadNotificationsCount = unreadCountData?.unreadCount || 0;

  // Available languages
  const languages = [
    { code: "en", name: t("English"), nativeName: t("English") },
    { code: "ar", name: t("Arabic"), nativeName: "العربية" },
  ];

  // Theme display names
  const themeDisplayNames = {
    light: t("Light"),
    dark: t("Dark"),
    blue: t("Ocean Blue"),
    purple: t("Royal Purple"),
    green: t("Forest Green"),
    navy: t("Navy Blue"),
  };

  // Theme icons
  const getThemeIcon = (themeName) => {
    switch (themeName) {
      case "dark":
        return <Moon className="w-4 h-4" />;
      case "light":
        return <Sun className="w-4 h-4" />;
      default:
        return <Palette className="w-4 h-4" />;
    }
  };

  const handleLogout = async () => {
    await logout();
    setShowUserMenu(false);
  };

  const handleThemeChange = (themeName) => {
    changeTheme(themeName);
    setShowThemeMenu(false);
  };

  const handleLanguageChange = (langCode) => {
    changeLanguage(langCode);
    setShowLanguageMenu(false);
  };

  // Generate user avatar URL (placeholder - replace with actual user image)
  const getUserAvatar = () => {
    if (currentUser?.profileImage) {
      return currentUser.profileImage;
    }
    return `https://ui-avatars.com/api/?name=${currentUser?.username || "User"}&background=random`;
  };

  return (
    <nav
      className="sticky top-0 z-50 shadow-md transition-all duration-300"
      style={{
        backgroundColor: theme.colors.surface,
        borderBottom: `1px solid ${theme.colors.border}`,
      }}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Left Section: Sidebar Toggle + Logo */}
          <div className="flex items-center gap-4">
            {/* Logo & Title */}
            <Link
              to="/"
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center overflow-hidden"
                style={{
                  backgroundColor: theme.colors.primary,
                }}
              >
                <img
                  src={Logo}
                  alt="Al Rayyan Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <span
                className="text-xl font-bold hidden sm:block"
                style={{ color: theme.colors.text }}
              >
                {t("Al Rayyan") || "Al Rayyan"}
              </span>
            </Link>
          </div>

          {/* Center Section: Quick Links (Desktop) */}
          <div className="hidden lg:flex items-center gap-6">
            {/* <Link
              to="/lms"
              className="text-sm font-medium hover:opacity-80 transition-opacity"
              style={{ color: theme.colors.text }}
            >
              {t("LMS") || "LMS"}
            </Link> */}
            {(currentUser?.role === "ADMIN" ||
              currentUser?.role === "CASHIER") && (
              <Link
                to="/admin/pos"
                className="text-sm font-medium hover:opacity-80 transition-opacity"
                style={{ color: theme.colors.text }}
              >
                {t("POS") || "POS"}
              </Link>
            )}
          </div>

          {/* Right Section: Desktop Controls */}
          <div className="hidden md:flex items-center gap-3">
            {/* Notifications Icon */}
            <NavLink
              to={"/notifications"}
              className="p-2 rounded-lg transition-all duration-200 hover:scale-105 relative"
              style={{
                backgroundColor: theme.colors.background,
                color: theme.colors.text,
              }}
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationsCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 min-w-[20px] h-5 rounded-full flex items-center justify-center text-xs font-bold px-1"
                  style={{
                    backgroundColor: theme.colors.error,
                    color: "#ffffff",
                  }}
                >
                  {unreadNotificationsCount > 99
                    ? "99+"
                    : unreadNotificationsCount}
                </span>
              )}
            </NavLink>

            {/* Cart Icon with Badge */}
            <Link
              to="/cart"
              className="p-2 rounded-lg transition-all duration-200 hover:scale-105 relative"
              style={{
                backgroundColor: theme.colors.background,
                color: theme.colors.text,
              }}
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartItemsCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 min-w-[20px] h-5 rounded-full flex items-center justify-center text-xs font-bold px-1"
                  style={{
                    backgroundColor: theme.colors.primary,
                    color: "#ffffff",
                  }}
                >
                  {cartItemsCount}
                </span>
              )}
            </Link>

            {/* Theme Selector */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowThemeMenu(!showThemeMenu);
                  setShowLanguageMenu(false);
                  setShowUserMenu(false);
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 hover:scale-105"
                style={{
                  backgroundColor: theme.colors.background,
                  color: theme.colors.text,
                  border: `1px solid ${theme.colors.border}`,
                }}
                aria-label="Select Theme"
              >
                {getThemeIcon(currentTheme)}
                <span className="text-sm font-medium">
                  {themeDisplayNames[currentTheme]}
                </span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {showThemeMenu && (
                <div
                  className="absolute mt-2 w-48 rounded-lg shadow-lg overflow-hidden"
                  style={{
                    backgroundColor: theme.colors.surface,
                    border: `1px solid ${theme.colors.border}`,
                    [isRTL ? "left" : "right"]: 0,
                  }}
                >
                  {availableThemes.map((themeName) => (
                    <button
                      key={themeName}
                      onClick={() => handleThemeChange(themeName)}
                      className="w-full px-4 py-2.5 text-left flex items-center gap-3 transition-all duration-200"
                      style={{
                        color: theme.colors.text,
                        backgroundColor:
                          currentTheme === themeName
                            ? theme.colors.primaryHover
                            : "transparent",
                      }}
                      onMouseEnter={(e) => {
                        if (currentTheme !== themeName) {
                          e.currentTarget.style.backgroundColor =
                            theme.colors.surfaceHover;
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (currentTheme !== themeName) {
                          e.currentTarget.style.backgroundColor = "transparent";
                        }
                      }}
                    >
                      {getThemeIcon(themeName)}
                      <span className="text-sm font-medium">
                        {themeDisplayNames[themeName]}
                      </span>
                      {currentTheme === themeName && (
                        <span className="ml-auto text-xs">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowLanguageMenu(!showLanguageMenu);
                  setShowThemeMenu(false);
                  setShowUserMenu(false);
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 hover:scale-105"
                style={{
                  backgroundColor: theme.colors.background,
                  color: theme.colors.text,
                  border: `1px solid ${theme.colors.border}`,
                }}
                aria-label="Select Language"
              >
                <Globe className="w-4 h-4" />
                <span className="text-sm font-medium uppercase">
                  {currentLanguage}
                </span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {showLanguageMenu && (
                <div
                  className="absolute mt-2 w-56 rounded-lg shadow-lg overflow-hidden max-h-96 overflow-y-auto"
                  style={{
                    backgroundColor: theme.colors.surface,
                    border: `1px solid ${theme.colors.border}`,
                    [isRTL ? "left" : "right"]: 0,
                  }}
                >
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => handleLanguageChange(lang.code)}
                      className="w-full px-4 py-2.5 text-left transition-all duration-200"
                      style={{
                        color: theme.colors.text,
                        backgroundColor:
                          currentLanguage === lang.code
                            ? theme.colors.primaryHover
                            : "transparent",
                      }}
                      onMouseEnter={(e) => {
                        if (currentLanguage !== lang.code) {
                          e.currentTarget.style.backgroundColor =
                            theme.colors.surfaceHover;
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (currentLanguage !== lang.code) {
                          e.currentTarget.style.backgroundColor = "transparent";
                        }
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium">{lang.name}</div>
                          <div className="text-xs opacity-70">
                            {lang.nativeName}
                          </div>
                        </div>
                        {currentLanguage === lang.code && (
                          <span className="text-xs">✓</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* User Menu */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => {
                    setShowUserMenu(!showUserMenu);
                    setShowThemeMenu(false);
                    setShowLanguageMenu(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 hover:scale-105"
                  style={{
                    backgroundColor: theme.colors.primary,
                    color: "#ffffff",
                  }}
                  aria-label="User Menu"
                >
                  <img
                    src={getUserAvatar()}
                    alt={currentUser.username}
                    className="w-7 h-7 rounded-full object-cover border-2"
                    style={{ borderColor: "#ffffff" }}
                  />
                  <span className="text-sm font-medium">
                    {currentUser.username}
                  </span>
                  <ChevronDown className="w-4 h-4" />
                </button>

                {showUserMenu && (
                  <div
                    className="absolute mt-2 w-64 rounded-lg shadow-lg overflow-hidden"
                    style={{
                      backgroundColor: theme.colors.surface,
                      border: `1px solid ${theme.colors.border}`,
                      [isRTL ? "left" : "right"]: 0,
                    }}
                  >
                    <div
                      className="px-4 py-4 border-b flex items-center gap-3"
                      style={{ borderColor: theme.colors.border }}
                    >
                      <img
                        src={getUserAvatar()}
                        alt={currentUser.username}
                        className="w-12 h-12 rounded-full object-cover border-2"
                        style={{ borderColor: theme.colors.primary }}
                      />
                      <div className="flex-1">
                        <p
                          className="text-sm font-medium"
                          style={{ color: theme.colors.text }}
                        >
                          {currentUser.username}
                        </p>
                        <p
                          className="text-xs mt-1"
                          style={{ color: theme.colors.textMuted }}
                        >
                          {currentUser.email}
                        </p>
                        <p
                          className="text-xs mt-1.5 inline-block px-2 py-0.5 rounded"
                          style={{
                            backgroundColor: theme.colors.primary,
                            color: "#ffffff",
                          }}
                        >
                          {currentUser.role}
                        </p>
                      </div>
                    </div>

                    <Link
                      to="/user/9999"
                      className="w-full px-4 py-2.5 text-left flex items-center gap-3 transition-all duration-200"
                      style={{
                        color: theme.colors.text,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor =
                          theme.colors.surfaceHover;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                      onClick={() => setShowUserMenu(false)}
                    >
                      <User className="w-4 h-4" />
                      <span className="text-sm font-medium">
                        {t("Profile") || "Profile"}
                      </span>
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full px-4 py-2.5 text-left flex items-center gap-3 transition-all duration-200"
                      style={{
                        color: theme.colors.error,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor =
                          theme.colors.surfaceHover;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      <LogOut className="w-4 h-4" />
                      <span className="text-sm font-medium">
                        {t("Logout") || "Logout"}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105"
                style={{
                  backgroundColor: theme.colors.primary,
                  color: "#ffffff",
                }}
              >
                {t("login") || "Login"}
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg"
            style={{
              backgroundColor: theme.colors.background,
              color: theme.colors.text,
            }}
            aria-label="Toggle Mobile Menu"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div
            className="md:hidden pb-4 space-y-3"
            style={{
              borderTop: `1px solid ${theme.colors.border}`,
              paddingTop: "1rem",
            }}
          >
            {/* Quick Links Mobile */}
            <div className="space-y-2">
              <Link
                to="/lms"
                className="block px-4 py-2 rounded-lg text-sm font-medium"
                style={{
                  backgroundColor: theme.colors.background,
                  color: theme.colors.text,
                }}
                onClick={() => setMobileMenuOpen(false)}
              >
                {t("LMS") || "LMS"}
              </Link>
              {(currentUser?.role === "ADMIN" ||
                currentUser?.role === "CASHIER") && (
                <Link
                  to="/admin/pos"
                  className="block px-4 py-2 rounded-lg text-sm font-medium"
                  style={{
                    backgroundColor: theme.colors.background,
                    color: theme.colors.text,
                  }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t("POS") || "POS"}
                </Link>
              )}

              <Link
                to="/cart"
                className="block px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-between"
                style={{
                  backgroundColor: theme.colors.background,
                  color: theme.colors.text,
                }}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>{t("cart") || "Cart"}</span>
                {cartItemsCount > 0 && (
                  <span
                    className="px-2 py-0.5 rounded-full text-xs font-bold"
                    style={{
                      backgroundColor: theme.colors.primary,
                      color: "#ffffff",
                    }}
                  >
                    {cartItemsCount}
                  </span>
                )}
              </Link>
              <Link
                to="/notifications"
                className="block px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-between"
                style={{
                  backgroundColor: theme.colors.background,
                  color: theme.colors.text,
                }}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>{t("Notifications") || "Notifications"}</span>
                {unreadNotificationsCount > 0 && (
                  <span
                    className="px-2 py-0.5 rounded-full text-xs font-bold"
                    style={{
                      backgroundColor: theme.colors.error,
                      color: "#ffffff",
                    }}
                  >
                    {unreadNotificationsCount > 99
                      ? "99+"
                      : unreadNotificationsCount}
                  </span>
                )}
              </Link>
            </div>

            {/* Theme Selector Mobile */}
            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: theme.colors.textSecondary }}
              >
                {t("theme") || "Theme"}
              </label>
              <select
                value={currentTheme}
                onChange={(e) => handleThemeChange(e.target.value)}
                className="w-full px-4 py-2 rounded-lg"
                style={{
                  backgroundColor: theme.colors.background,
                  color: theme.colors.text,
                  border: `1px solid ${theme.colors.border}`,
                }}
              >
                {availableThemes.map((themeName) => (
                  <option key={themeName} value={themeName}>
                    {themeDisplayNames[themeName]}
                  </option>
                ))}
              </select>
            </div>

            {/* Language Selector Mobile */}
            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: theme.colors.textSecondary }}
              >
                {t("language") || "Language"}
              </label>
              <select
                value={currentLanguage}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="w-full px-4 py-2 rounded-lg"
                style={{
                  backgroundColor: theme.colors.background,
                  color: theme.colors.text,
                  border: `1px solid ${theme.colors.border}`,
                }}
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName} ({lang.name})
                  </option>
                ))}
              </select>
            </div>

            {/* User Info Mobile */}
            {currentUser ? (
              <div
                className="p-4 rounded-lg space-y-3"
                style={{
                  backgroundColor: theme.colors.background,
                  border: `1px solid ${theme.colors.border}`,
                }}
              >
                <div className="flex items-center gap-3">
                  <img
                    src={getUserAvatar()}
                    alt={currentUser.username}
                    className="w-12 h-12 rounded-full object-cover border-2"
                    style={{ borderColor: theme.colors.primary }}
                  />
                  <div>
                    <p
                      className="text-sm font-medium"
                      style={{ color: theme.colors.text }}
                    >
                      {currentUser.username}
                    </p>
                    <p
                      className="text-xs mt-1"
                      style={{ color: theme.colors.textMuted }}
                    >
                      {currentUser.email}
                    </p>
                    <p
                      className="text-xs mt-2 inline-block px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: theme.colors.primary,
                        color: "#ffffff",
                      }}
                    >
                      {currentUser.role}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-all duration-200"
                  style={{
                    backgroundColor: theme.colors.error,
                    color: "#ffffff",
                  }}
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {t("Logout") || "Logout"}
                  </span>
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="block w-full px-4 py-2 rounded-lg text-center text-sm font-medium"
                style={{
                  backgroundColor: theme.colors.primary,
                  color: "#ffffff",
                }}
                onClick={() => setMobileMenuOpen(false)}
              >
                {t("Login") || "Login"}
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
