import { ErrorBoundary } from "react-error-boundary";
import { AlertCircle, RefreshCw } from "lucide-react";

// Context
import { useTheme } from "../../context/ThemeContext";

function ErrorFallback({ error, resetErrorBoundary }) {
  const { theme } = useTheme();

  return (
    <div className="flex flex-col justify-center items-center p-8">
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
        style={{ backgroundColor: theme.colors.errorLight }}
      >
        <AlertCircle size={32} style={{ color: theme.colors.error }} />
      </div>

      <h3
        className="text-lg font-bold mb-2"
        style={{ color: theme.colors.text }}
      >
        Failed to load data
      </h3>

      <p
        className="text-sm mb-4 text-center"
        style={{ color: theme.colors.textSecondary }}
      >
        {error?.message || "Something went wrong"}
      </p>

      <button
        onClick={resetErrorBoundary}
        className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-colors"
        style={{ backgroundColor: theme.colors.primary }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = theme.colors.primaryHover;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = theme.colors.primary;
        }}
      >
        <RefreshCw size={18} />
        Try Again
      </button>
    </div>
  );
}

export function ApiErrorBoundary({ children }) {
  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onReset={() => {
        // Reset query or reload
        window.location.reload();
      }}
    >
      {children}
    </ErrorBoundary>
  );
}
