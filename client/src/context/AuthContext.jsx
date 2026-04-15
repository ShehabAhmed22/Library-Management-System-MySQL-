import { createContext, useContext, useState, useEffect } from "react";
import { makeRequest } from "../requestMethod";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (token && user) {
      setCurrentUser(JSON.parse(user));
      // Fetch fresh profile data when app loads
      getProfile();
    } else {
      setLoading(false);
    }
  }, []);

  // Register
  const register = async (username, email, password, phone) => {
    try {
      const response = await makeRequest.post("/auth/register", {
        username,
        email,
        password,
        phone,
      });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || "Registration failed",
      };
    }
  };

  // Login
  const login = async (email, password) => {
    try {
      const response = await makeRequest.post("/auth/login", {
        email,
        password,
      });

      const { user, token } = response.data;

      // Save to localStorage
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // Update state
      setCurrentUser(user);

      // Fetch complete profile after login
      await getProfile();

      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || "Login failed",
      };
    }
  };

  // Logout
  const logout = async () => {
    try {
      await makeRequest.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Clear localStorage
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // Clear state
      setCurrentUser(null);
    }
  };

  // Get Profile
  const getProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return { success: false, error: "No token found" };
      }

      const response = await makeRequest.get("/auth/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const user = response.data.user;
      setCurrentUser(user);
      localStorage.setItem("user", JSON.stringify(user));
      setLoading(false);

      return { success: true, data: user };
    } catch (error) {
      setLoading(false);
      // If token is invalid, clear auth data
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setCurrentUser(null);
      }
      return {
        success: false,
        error: error.response?.data?.error || "Failed to get profile",
      };
    }
  };

  const value = {
    currentUser,
    loading,
    register,
    login,
    logout,
    getProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
