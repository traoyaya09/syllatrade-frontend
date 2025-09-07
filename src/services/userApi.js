// services/userApi.js
import axios from "axios";
import store from "../redux/store";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

// ===================== Helper: Get Auth Config =====================
export const getAuthConfig = () => {
  try {
    const state = store.getState();
    const token = state.auth?.token || localStorage.getItem("token");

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

  return Promise.reject({
    success: false,
    message,
    status: error?.response?.status || 500,
  });
};

// ===================== User API Methods =====================

// 🔐 Auth-related
export const registerUser = async (userData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/register`, userData);
    return response.data;
  } catch (error) {
    return handleApiError(error, "registering user");
  }
};

export const loginUser = async (credentials) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, credentials);
    return response.data;
  } catch (error) {
    return handleApiError(error, "logging in user");
  }
};

export const resetPassword = async (resetData, useAuth = false) => {
  try {
    const config = useAuth ? getAuthConfig() : { headers: { "Content-Type": "application/json" } };
    const response = await axios.post(`${API_BASE_URL}/auth/reset-password`, resetData, config);
    return response.data;
  } catch (error) {
    return handleApiError(error, "resetting password");
  }
};

// 👤 User profile
export const getUserProfile = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/users/profile`, getAuthConfig());
    return response.data;
  } catch (error) {
    return handleApiError(error, "getting profile");
  }
};

export const updateUserProfile = async (userData) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/users/profile`, userData, getAuthConfig());
    return response.data;
  } catch (error) {
    return handleApiError(error, "updating profile");
  }
};

// 👥 Admin functions

// ===================== Admin APIs =====================

export const getUsers = async (token) => {
  try {
    const res = await axios.get(`${API_BASE_URL}/users`, getAuthConfig(token));
    return res.data;
  } catch (err) {
    return handleApiError(err, "fetching users");
  }
};

export const getUserById = async (id, token) => {
  try {
    const res = await axios.get(`${API_BASE_URL}/users/${id}`, getAuthConfig(token));
    return res.data;
  } catch (err) {
    return handleApiError(err, "fetching user by ID");
  }
};

export const updateUserById = async (id, data, token) => {
  try {
    const res = await axios.put(`${API_BASE_URL}/users/${id}`, data, getAuthConfig(token));
    return res.data;
  } catch (err) {
    return handleApiError(err, "updating user");
  }
};

export const disableUser = async (id, token) => {
  try {
    const res = await axios.patch(`${API_BASE_URL}/users/${id}/disable`, {}, getAuthConfig(token));
    return res.data;
  } catch (err) {
    return handleApiError(err, "disabling user");
  }
};