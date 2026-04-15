import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";

// React-Hook-Form && Validation
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  loginSchema,
  registerSchema,
} from "../../validation/auth/auth.validate";

// Context
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";

function Auth() {
  const { theme } = useTheme();
  const { t, isRTL } = useLanguage();
  const { register: registerUser, login } = useAuth();
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState("");

  // Password visibility states
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Login Form
  const {
    register: registerLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
    reset: resetLogin,
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
  });

  // Register Form
  const {
    register: registerForm,
    handleSubmit: handleRegisterSubmit,
    formState: { errors: registerErrors },
    reset: resetRegister,
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: "onBlur",
  });

  // Handle login submit
  const onLoginSubmit = async (data) => {
    setLoading(true);
    setApiError("");

    const result = await login(data.email, data.password);

    if (result.success) {
      resetLogin();
      navigate("/");
    } else {
      setApiError(result.error);
    }

    setLoading(false);
  };

  // Handle register submit
  const onRegisterSubmit = async (data) => {
    setLoading(true);
    setApiError("");
    setSuccess("");

    const result = await registerUser(
      data.username,
      data.email,
      data.password,
      data.phone,
    );

    if (result.success) {
      setSuccess(t("Registration successful! Please login."));
      resetRegister();

      setTimeout(() => {
        setIsLogin(true);
        setSuccess("");
      }, 2000);
    } else {
      setApiError(result.error);
    }

    setLoading(false);
  };

  // Toggle between login and register
  const toggleAuthMode = (loginMode) => {
    setIsLogin(loginMode);
    setApiError("");
    setSuccess("");
    resetLogin();
    resetRegister();
    // Reset password visibility
    setShowLoginPassword(false);
    setShowRegisterPassword(false);
    setShowConfirmPassword(false);
  };

  // Input Field Component
  const InputField = ({
    id,
    name,
    type,
    label,
    placeholder,
    register,
    error,
    required = false,
  }) => (
    <div>
      <label
        htmlFor={id}
        className={`block text-sm font-semibold mb-2 ${isRTL ? "text-right" : ""}`}
        style={{ color: theme.colors.text }}
      >
        {label}
        {required && <span style={{ color: theme.colors.error }}> *</span>}
      </label>
      <input
        type={type}
        id={id}
        {...register(name)}
        className={`w-full px-4 py-3 rounded-lg outline-none transition-all duration-300 focus:ring-2 ${
          isRTL ? "text-right" : ""
        } ${error ? "ring-2" : ""}`}
        style={{
          backgroundColor: theme.colors.surface,
          color: theme.colors.text,
          borderColor: error ? theme.colors.error : theme.colors.border,
          borderWidth: "1px",
          borderStyle: "solid",
          ...(error && { ringColor: theme.colors.error + "40" }),
        }}
        placeholder={placeholder}
        dir={isRTL ? "rtl" : "ltr"}
      />
      {error && (
        <p
          className={`text-xs mt-1.5 ${isRTL ? "text-right" : ""}`}
          style={{ color: theme.colors.error }}
        >
          {t(error.message)}
        </p>
      )}
    </div>
  );

  // Password Input Field Component with Eye Toggle
  const PasswordField = ({
    id,
    name,
    label,
    placeholder,
    register,
    error,
    required = false,
    showPassword,
    togglePassword,
  }) => (
    <div>
      <label
        htmlFor={id}
        className={`block text-sm font-semibold mb-2 ${isRTL ? "text-right" : ""}`}
        style={{ color: theme.colors.text }}
      >
        {label}
        {required && <span style={{ color: theme.colors.error }}> *</span>}
      </label>
      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          id={id}
          {...register(name)}
          className={`w-full px-4 py-3 rounded-lg outline-none transition-all duration-300 focus:ring-2 ${
            isRTL ? "text-right pr-12" : "pr-12"
          } ${error ? "ring-2" : ""}`}
          style={{
            backgroundColor: theme.colors.surface,
            color: theme.colors.text,
            borderColor: error ? theme.colors.error : theme.colors.border,
            borderWidth: "1px",
            borderStyle: "solid",
            ...(error && { ringColor: theme.colors.error + "40" }),
          }}
          placeholder={placeholder}
          dir={isRTL ? "rtl" : "ltr"}
        />
        <button
          type="button"
          onClick={togglePassword}
          className={`absolute top-1/2 -translate-y-1/2 ${
            isRTL ? "left-3" : "right-3"
          } p-1 rounded-md transition-all duration-200 hover:bg-opacity-10`}
          style={{
            color: theme.colors.textSecondary,
          }}
          tabIndex={-1}
        >
          {showPassword ? (
            <EyeOff size={20} className="transition-transform duration-200" />
          ) : (
            <Eye size={20} className="transition-transform duration-200" />
          )}
        </button>
      </div>
      {error && (
        <p
          className={`text-xs mt-1.5 ${isRTL ? "text-right" : ""}`}
          style={{ color: theme.colors.error }}
        >
          {t(error.message)}
        </p>
      )}
    </div>
  );

  return (
    <section
      className="min-h-screen flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 transition-colors duration-300"
      style={{ backgroundColor: theme.colors.surface }}
      dir={isRTL ? "rtl" : "ltr"}
    >
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3"
            style={{ color: theme.colors.text }}
          >
            {isLogin ? (
              <>
                <span style={{ color: theme.colors.primary }}>
                  {t("Welcome Back")}
                </span>{" "}
                👋
              </>
            ) : (
              <>
                <span style={{ color: theme.colors.primary }}>
                  {t("Join Us")}
                </span>{" "}
                🚀
              </>
            )}
          </h1>
          <p
            className="text-base sm:text-lg"
            style={{ color: theme.colors.textSecondary }}
          >
            {isLogin
              ? t("Login to access your account")
              : t("Create your account to get started")}
          </p>
        </div>

        {/* Auth Card */}
        <div
          className="rounded-2xl p-6 sm:p-8 shadow-xl border"
          style={{
            backgroundColor: theme.colors.background,
            borderColor: theme.colors.border + "30",
          }}
        >
          {/* Toggle Buttons */}
          <div
            className="flex gap-2 p-1.5 rounded-xl mb-6"
            style={{ backgroundColor: theme.colors.surface }}
          >
            <button
              onClick={() => toggleAuthMode(true)}
              className="flex-1 py-2.5 px-4 rounded-lg font-semibold transition-all duration-300 transform"
              style={{
                backgroundColor: isLogin ? theme.colors.primary : "transparent",
                color: isLogin ? "#ffffff" : theme.colors.text,
                boxShadow: isLogin
                  ? `0 4px 12px ${theme.colors.primary}40`
                  : "none",
              }}
            >
              {t("Login")}
            </button>
            <button
              onClick={() => toggleAuthMode(false)}
              className="flex-1 py-2.5 px-4 rounded-lg font-semibold transition-all duration-300 transform"
              style={{
                backgroundColor: !isLogin
                  ? theme.colors.primary
                  : "transparent",
                color: !isLogin ? "#ffffff" : theme.colors.text,
                boxShadow: !isLogin
                  ? `0 4px 12px ${theme.colors.primary}40`
                  : "none",
              }}
            >
              {t("Register")}
            </button>
          </div>

          {/* API Error Message */}
          {apiError && (
            <div
              className={`p-4 rounded-lg mb-4 border ${isRTL ? "text-right" : ""} animate-shake`}
              style={{
                backgroundColor: theme.colors.error + "15",
                borderColor: theme.colors.error + "40",
                color: theme.colors.error,
              }}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">⚠️</span>
                <span className="font-medium">{apiError}</span>
              </div>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div
              className={`p-4 rounded-lg mb-4 border ${isRTL ? "text-right" : ""} animate-slideIn`}
              style={{
                backgroundColor: theme.colors.success + "15",
                borderColor: theme.colors.success + "40",
                color: theme.colors.success,
              }}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">✓</span>
                <span className="font-medium">{success}</span>
              </div>
            </div>
          )}

          {/* Login Form */}
          {isLogin && (
            <form
              onSubmit={handleLoginSubmit(onLoginSubmit)}
              className="space-y-5"
            >
              <InputField
                id="login-email"
                name="email"
                type="email"
                label={t("Email Address")}
                placeholder={t("Enter your email")}
                register={registerLogin}
                error={loginErrors.email}
                required
              />

              <PasswordField
                id="login-password"
                name="password"
                label={t("Password")}
                placeholder={t("Enter your password")}
                register={registerLogin}
                error={loginErrors.password}
                required
                showPassword={showLoginPassword}
                togglePassword={() => setShowLoginPassword(!showLoginPassword)}
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-lg font-semibold text-white transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98] mt-6"
                style={{
                  backgroundColor: theme.colors.primary,
                  boxShadow: `0 4px 14px ${theme.colors.primary}40`,
                }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="animate-spin h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    {t("Loading...")}
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    {t("Login")}
                    <span className="text-lg">→</span>
                  </span>
                )}
              </button>
            </form>
          )}

          {/* Register Form */}
          {!isLogin && (
            <form
              onSubmit={handleRegisterSubmit(onRegisterSubmit)}
              className="space-y-5"
            >
              <InputField
                id="register-username"
                name="username"
                type="text"
                label={t("Username")}
                placeholder={t("Enter your username")}
                register={registerForm}
                error={registerErrors.username}
                required
              />

              <InputField
                id="register-email"
                name="email"
                type="email"
                label={t("Email Address")}
                placeholder={t("Enter your email")}
                register={registerForm}
                error={registerErrors.email}
                required
              />

              {/* ADD THIS PHONE FIELD */}
              <InputField
                id="register-phone"
                name="phone"
                type="tel"
                label={t("Phone Number")}
                placeholder={t("Enter your phone number")}
                register={registerForm}
                error={registerErrors.phone}
                required
              />

              <PasswordField
                id="register-password"
                name="password"
                label={t("Password")}
                placeholder={t("Enter your password")}
                register={registerForm}
                error={registerErrors.password}
                required
                showPassword={showRegisterPassword}
                togglePassword={() =>
                  setShowRegisterPassword(!showRegisterPassword)
                }
              />

              <PasswordField
                id="register-confirm-password"
                name="confirmPassword"
                label={t("Confirm Password")}
                placeholder={t("Confirm your password")}
                register={registerForm}
                error={registerErrors.confirmPassword}
                required
                showPassword={showConfirmPassword}
                togglePassword={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-lg font-semibold text-white transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98] mt-6"
                style={{
                  backgroundColor: theme.colors.primary,
                  boxShadow: `0 4px 14px ${theme.colors.primary}40`,
                }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="animate-spin h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    {t("Loading...")}
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    {t("Register")}
                    <span className="text-lg">→</span>
                  </span>
                )}
              </button>
            </form>
          )}

          {/* Additional Info */}
          <div className="mt-6 text-center">
            <p
              className="text-sm"
              style={{ color: theme.colors.textSecondary }}
            >
              {isLogin ? (
                <>
                  {t("Don't have an account?")}{" "}
                  <button
                    onClick={() => toggleAuthMode(false)}
                    className="font-semibold transition-colors duration-200 hover:underline"
                    style={{ color: theme.colors.primary }}
                  >
                    {t("Register here")}
                  </button>
                </>
              ) : (
                <>
                  {t("Already have an account?")}{" "}
                  <button
                    onClick={() => toggleAuthMode(true)}
                    className="font-semibold transition-colors duration-200 hover:underline"
                    style={{ color: theme.colors.primary }}
                  >
                    {t("Login here")}
                  </button>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-8 text-center">
          <p
            className="text-xs sm:text-sm"
            style={{ color: theme.colors.textSecondary }}
          >
            {t("By continuing, you agree to our")}{" "}
            <a
              href="/terms"
              className="font-medium hover:underline"
              style={{ color: theme.colors.primary }}
            >
              {t("Terms of Service")}
            </a>{" "}
            {t("and")}{" "}
            <a
              href="/privacy"
              className="font-medium hover:underline"
              style={{ color: theme.colors.primary }}
            >
              {t("Privacy Policy")}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

export default Auth;
