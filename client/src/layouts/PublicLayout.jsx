// Components
import Footer from "../components/global/Footer";
import Navbar from "../components/global/Navbar";

// Context
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";

// Public No authentication required
function PublicLayout({ children }) {
  const { theme } = useTheme();
  const { isRTL } = useLanguage();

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
      {children}
      <Footer />
    </div>
  );
}

export default PublicLayout;
