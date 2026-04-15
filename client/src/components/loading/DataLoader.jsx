import { Loader2 } from "lucide-react";

// Context
import { useTheme } from "../../context/ThemeContext";

export function DataLoader({ message }) {
  const { theme } = useTheme();

  return (
    <div className="flex flex-col justify-center items-center p-8">
      <Loader2
        size={40}
        style={{ color: theme.colors.primary }}
        className="animate-spin mb-3"
      />
      <p style={{ color: theme.colors.textSecondary }}>{message}</p>
    </div>
  );
}
