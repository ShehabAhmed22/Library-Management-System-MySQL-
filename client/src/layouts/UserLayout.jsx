import { Navigate } from "react-router-dom";

// Components
import Navbar from "../components/global/Navbar";
import Footer from "../components/global/Footer";

// Context
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";

function UserLayout({ children }) {
  const { currentUser, loading } = useAuth();
  const { theme } = useTheme();
  const { isRTL } = useLanguage();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-bold">Loading...</div>
      </div>
    );
  }

  // Check if user is authenticated
  if (!currentUser) {
    return <Navigate to="/auth" replace />;
  }

  // Any authenticated user can access (USER, CASHIER, or ADMIN)
  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
      }}
      dir={isRTL ? "rtl" : "ltr"}
    >
      <Navbar />
      <div className="container mx-auto px-4 py-8">{children}</div>
      <Footer />
    </div>
  );
}

export default UserLayout;
