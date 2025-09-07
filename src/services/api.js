// services/api.js
import axios from "axios";
import store from "../redux/store";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

// ------------------ Helper: Get Auth Config ------------------
export const getAuthConfig = (token) => {
  const finalToken = token || store.getState().auth?.token || localStorage.getItem("token");
  if (!finalToken) throw new Error("User not authenticated");
  return {
    headers: {
      Authorization: `Bearer ${finalToken}`,
      "Content-Type": "application/json",
    },
  };
};

// ------------------ Centralized Error Handler ------------------
const handleApiError = (error, action) => {
  const message = error?.response?.data?.message || error.message || "Unknown error";
  console.error(`❌ API error while ${action}:`, message);
  return Promise.reject({ success: false, message, status: error?.response?.status || 500 });
};

// ===================== Auth APIs =====================
export const registerUser = async (userData) => {
  try {
    const res = await axios.post(`${API_BASE_URL}/auth/register`, userData, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (err) {
    return handleApiError(err, "registering user");
  }
};

export const loginUser = async (credentials) => {
  try {
    const res = await axios.post(`${API_BASE_URL}/auth/login`, credentials, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (err) {
    return handleApiError(err, "logging in user");
  }
};

export const resetPassword = async (data) => {
  try {
    const res = await axios.post(`${API_BASE_URL}/auth/reset-password`, data, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (err) {
    return handleApiError(err, "resetting password");
  }
};

// ===================== User APIs =====================
// Self profile
export const getUserProfile = async (token) => {
  try {
    const res = await axios.get(`${API_BASE_URL}/users/profile`, getAuthConfig(token));
    return res.data;
  } catch (err) {
    return handleApiError(err, "fetching profile");
  }
};

export const updateUserProfile = async (data, token) => {
  try {
    const res = await axios.put(`${API_BASE_URL}/users/profile`, data, getAuthConfig(token));
    return res.data;
  } catch (err) {
    return handleApiError(err, "updating profile");
  }
};

// Admin user management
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

// ===================== Transaction APIs =====================
// User transaction endpoints
export const createTransaction = async (data, token) => {
  try {
    const res = await axios.post(`${API_BASE_URL}/transactions`, data, getAuthConfig(token));
    return res.data;
  } catch (err) {
    return handleApiError(err, "creating transaction");
  }
};

export const getTransactions = async (token) => {
  try {
    const res = await axios.get(`${API_BASE_URL}/transactions`, getAuthConfig(token));
    return res.data;
  } catch (err) {
    return handleApiError(err, "fetching transactions");
  }
};

export const getTransactionById = async (id, token) => {
  try {
    const res = await axios.get(`${API_BASE_URL}/transactions/${id}`, getAuthConfig(token));
    return res.data;
  } catch (err) {
    return handleApiError(err, "fetching transaction by ID");
  }
};

// Admin transaction endpoints
export const verifyTransaction = async (id, token) => {
  try {
    const res = await axios.post(`${API_BASE_URL}/transactions/admin/${id}/verify`, {}, getAuthConfig(token));
    return res.data;
  } catch (err) {
    return handleApiError(err, "verifying transaction");
  }
};

export const confirmWithdrawal = async (id, token) => {
  try {
    const res = await axios.post(`${API_BASE_URL}/transactions/admin/${id}/confirm`, {}, getAuthConfig(token));
    return res.data;
  } catch (err) {
    return handleApiError(err, "confirming withdrawal");
  }
};

export const rejectTransaction = async (id, token) => {
  try {
    const res = await axios.post(`${API_BASE_URL}/transactions/admin/${id}/reject`, {}, getAuthConfig(token));
    return res.data;
  } catch (err) {
    return handleApiError(err, "rejecting transaction");
  }
};

// Admin fetch all transactions
export const getAllTransactions = async (token) => {
  try {
    const res = await axios.get(`${API_BASE_URL}/transactions/admin/all`, getAuthConfig(token));
    return res.data;
  } catch (err) {
    return handleApiError(err, "fetching all transactions");
  }
};


// ✅ Fetch transaction history by ID
export const getTransactionHistory = async (transactionId, token) => {
  if (!token) throw new Error("User not authenticated");
  try {
    const response = await axios.get(
      `${API_BASE_URL}/transactions/${transactionId}/history`,
      { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } }
    );
    return response.data;
  } catch (error) {
    return handleApiError(error, "fetching transaction history");
  }
};
