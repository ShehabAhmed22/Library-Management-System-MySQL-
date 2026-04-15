import { Navigate } from "react-router-dom";

// Context
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";

// Auth Layout Component (No Navbar/Footer/Sidebar)
function AuthLayout({ children }) {
  const { theme } = useTheme();
  const { isRTL } = useLanguage();
  const { currentUser } = useAuth();

  // If user is already logged in, redirect to home
  if (currentUser) {
    return <Navigate to="/" replace />;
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
      {children}
    </div>
  );
}

export default AuthLayout;
