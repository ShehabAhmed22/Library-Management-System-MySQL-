import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";

// Components
import Navbar from "../components/global/Navbar";
import Sidebar from "../components/global/Sidebar";
import Footer from "../components/global/Footer";

// Context
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";

function AdminCashierLayout({ children, allowedRoles = ["ADMIN", "CASHIER"] }) {
  const { currentUser, loading } = useAuth();
  const { theme } = useTheme();
  const { isRTL } = useLanguage();

  // Sidebar state - default open on desktop, closed on mobile
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 1024);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          backgroundColor: theme.colors.background,
          color: theme.colors.text,
        }}
      >
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-16 h-16 border-4 border-t-transparent rounded-full animate-spin"
            style={{ borderColor: theme.colors.primary }}
          />
          <div className="text-2xl font-bold">Loading...</div>
        </div>
      </div>
    );
  }

  // Check if user is authenticated
  if (!currentUser) {
    return <Navigate to="/auth" replace />;
  }

  // Check if user has required role
  if (!allowedRoles.includes(currentUser.role)) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          backgroundColor: theme.colors.background,
          color: theme.colors.text,
        }}
      >
        <div className="text-center max-w-md mx-auto px-4">
          <h1
            className="text-3xl font-bold mb-4"
            style={{ color: theme.colors.error }}
          >
            Access Denied
          </h1>
          <p className="text-lg mb-4" style={{ color: theme.colors.text }}>
            You don't have permission to access this page.
          </p>
          <p className="text-sm mb-2" style={{ color: theme.colors.textMuted }}>
            This page is for{" "}
            <span className="font-bold">{allowedRoles.join(" or ")}</span> users
            only.
          </p>
          <p
            className="text-sm mb-6"
            style={{ color: theme.colors.textSecondary }}
          >
            Your role: <span className="font-bold">{currentUser.role}</span>
          </p>
          <button
            onClick={() => window.history.back()}
            className="px-6 py-2 rounded-lg transition-all duration-200 hover:scale-105"
            style={{
              backgroundColor: theme.colors.primary,
              color: "#ffffff",
            }}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
      }}
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* Navbar */}
      <Navbar />

      {/* Main Layout Container */}
      <div className="flex">
        {/* Sidebar */}
        <Sidebar isOpen={isSidebarOpen} onToggle={toggleSidebar} />

        {/* Main Content with Smooth Transition */}
        <main
          className="flex-1 transition-all duration-300 ease-in-out"
          style={{
            marginLeft: isRTL ? 0 : isSidebarOpen ? "16rem" : "5rem",
            marginRight: isRTL ? (isSidebarOpen ? "16rem" : "5rem") : 0,
          }}
        >
          <div className="w-full">
            {/* Page Content */}
            {children}
          </div>
        </main>
      </div>

      {/* Footer - Pass sidebar state */}
      <Footer isSidebarOpen={isSidebarOpen} />
    </div>
  );
}

export default AdminCashierLayout;
