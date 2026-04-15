import { Loader2 } from "lucide-react";

// Context
import { useTheme } from "../../context/ThemeContext";

export function PageLoader({ message }) {
  const { theme } = useTheme();

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="text-center">
        <Loader2
          size={48}
          style={{ color: theme.colors.primary }}
          className="animate-spin mx-auto mb-4"
        />
        <p
          className="text-lg font-medium"
          style={{ color: theme.colors.textSecondary }}
        >
          {message}
        </p>
      </div>
    </div>
  );
}

export default PageLoader;
