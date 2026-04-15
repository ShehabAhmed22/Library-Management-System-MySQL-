import { Loader2 } from "lucide-react";

// Context
import { useTheme } from "../../context/ThemeContext";

export function ComponentLoader() {
  const { theme } = useTheme();

  return (
    <div className="flex justify-center items-center p-8">
      <Loader2
        size={40}
        style={{ color: theme.colors.primary }}
        className="animate-spin"
      />
    </div>
  );
}
