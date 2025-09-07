// services/authApi.js
import axios from "axios";
import store from "../redux/store";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

// ===================== Helper: Get Auth Config =====================
export const getAuthConfig = () => {
  try {
    const state = store.getState();
    const token = state.auth?.token || localStorage.getItem("token"); // keep key consistent with slice

    if (!token) {
      throw new Error("User not authenticated");
    }

    return {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    };
  } catch (error) {
    console.error("Auth config error:", error.message);
    throw error;
  }
};

// ===================== Centralized Error Handler =====================
const handleApiError = (error, action) => {
  const message = error?.response?.data?.message || error.message || "Unknown error";
  console.error(`❌ API error while ${action}:`, message);

  // Return normalized error object
  return Promise.reject({
    success: false,
    message,
    status: error?.response?.status || 500,
  });
};

// ===================== API Methods =====================

// ✅ Register User
export const registerUser = async (userData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/register`, userData);
    return response.data;
  } catch (error) {
    return handleApiError(error, "registering user");
  }
};

// ✅ Login User
export const loginUser = async (credentials) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, credentials);
    return response.data; // expected: { user, token }
  } catch (error) {
    // Throw normalized error object so frontend can catch it
    const normalizedError = {
      success: false,
      message: error?.response?.data?.message || error.message || "Login failed",
      status: error?.response?.status || 500,
    };
    console.error("❌ API error while logging in user:", normalizedError.message);
    throw normalizedError;
  }
};


// ✅ Reset Password (optional token usage)
export const resetPassword = async (resetData, useAuth = false) => {
  try {
    const config = useAuth ? getAuthConfig() : { headers: { "Content-Type": "application/json" } };
    const response = await axios.post(`${API_BASE_URL}/auth/reset-password`, resetData, config);
    return response.data;
  } catch (error) {
    return handleApiError(error, "resetting password");
  }
};
