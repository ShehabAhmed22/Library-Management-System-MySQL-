import { useState } from "react";
import { Navigate } from "react-router-dom";

// Components
import Navbar from "../components/global/Navbar";
import Sidebar from "../components/global/Sidebar";
import Footer from "../components/global/Footer";

// Context
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";

function CashierLayout({ children }) {
  const { currentUser, loading } = useAuth();
  const { theme } = useTheme();
  const { isRTL } = useLanguage();

  // Sidebar state - default open on desktop, closed on mobile
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 1024);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          backgroundColor: theme.colors.background,
          color: theme.colors.text,
        }}
      >
        <div className="text-center">
          <div
            className="w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mx-auto mb-4"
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

  // Check if user has CASHIER or ADMIN role
  if (currentUser.role !== "CASHIER" && currentUser.role !== "ADMIN") {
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
          <p className="text-sm mb-6" style={{ color: theme.colors.textMuted }}>
            This page is for CASHIER users only.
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
      <Navbar onToggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} />

      {/* Main Layout Container */}
      <div className="flex">
        {/* Sidebar */}
        <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

        {/* Main Content */}
        <main
          className={`
            flex-1 transition-all duration-300
            ${isSidebarOpen ? "lg:ml-0" : "lg:ml-0"}
          `}
        >
          <div className="container mx-auto px-4 py-8">
            {/* Cashier Badge */}
            <div
              className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold shadow-md"
              style={{
                backgroundColor: theme.colors.success,
                color: "#ffffff",
              }}
            >
              <span className="text-lg">💰</span>
              <span>CASHIER PANEL</span>
            </div>

            {/* Page Content */}
            {children}
          </div>
        </main>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default CashierLayout;
