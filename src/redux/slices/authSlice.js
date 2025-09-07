// redux/authSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  loginUser as loginUserApi,
  registerUser,
  getUserProfile,
  updateUserProfile,
  getUsers,
  getUserById,
  updateUserById,
  disableUser,
} from "../../services/userApi";

// ===================== LocalStorage Helpers =====================
const loadFromStorage = (key, fallback = null) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
};

const saveToStorage = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const removeFromStorage = (key) => {
  localStorage.removeItem(key);
};

// ===================== Initial State =====================
const tokenFromStorage = localStorage.getItem("token") || null;
const userFromStorage = loadFromStorage("userInfo");

const initialState = {
  user: userFromStorage,
  token: tokenFromStorage,
  isLoggedIn: !!tokenFromStorage,
  usersList: [],
  selectedUser: null,
  loading: false,
  error: null,
};

// ===================== Async Thunks =====================

// Login and persist token
export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const data = await loginUserApi(credentials); // MUST return { user, token }
      saveToStorage("userInfo", data.user);
      localStorage.setItem("token", data.token);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Login failed");
    }
  }
);

// Register
export const register = createAsyncThunk(
  "auth/register",
  async (userData, { rejectWithValue }) => {
    try {
      const data = await registerUser(userData);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Registration failed");
    }
  }
);

// Profile
export const fetchProfile = createAsyncThunk(
  "auth/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      const data = await getUserProfile();
      saveToStorage("userInfo", data);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Fetching profile failed");
    }
  }
);

export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async (userData, { rejectWithValue }) => {
    try {
      const data = await updateUserProfile(userData);
      saveToStorage("userInfo", data);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Updating profile failed");
    }
  }
);

// Admin actions
export const fetchUsers = createAsyncThunk(
  "auth/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const data = await getUsers();
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Fetching users failed");
    }
  }
);

export const fetchUserById = createAsyncThunk(
  "auth/fetchUserById",
  async (id, { rejectWithValue }) => {
    try {
      const data = await getUserById(id);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Fetching user failed");
    }
  }
);

export const editUserById = createAsyncThunk(
  "auth/editUserById",
  async ({ id, userData }, { rejectWithValue }) => {
    try {
      const data = await updateUserById(id, userData);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Updating user failed");
    }
  }
);

export const removeUser = createAsyncThunk(
  "auth/removeUser",
  async (id, { rejectWithValue }) => {
    try {
      const data = await disableUser(id);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Removing user failed");
    }
  }
);

// ===================== Slice =====================
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      removeFromStorage("userInfo");
      removeFromStorage("token");
      state.user = null;
      state.token = null;
      state.isLoggedIn = false;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const handlePending = (state) => {
      state.loading = true;
      state.error = null;
    };
    const handleRejected = (state, action) => {
      state.loading = false;
      state.error = action.payload || "Something went wrong";
    };

    builder
      // Login
      .addCase(login.pending, handlePending)
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isLoggedIn = true;
      })
      .addCase(login.rejected, handleRejected)

      // Register
      .addCase(register.pending, handlePending)
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(register.rejected, handleRejected)

      // Profile
      .addCase(fetchProfile.pending, handlePending)
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(fetchProfile.rejected, handleRejected)
      .addCase(updateProfile.pending, handlePending)
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(updateProfile.rejected, handleRejected)

      // Admin (unchanged)
      .addCase(fetchUsers.pending, handlePending)
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.usersList = action.payload;
      })
      .addCase(fetchUsers.rejected, handleRejected)
      .addCase(fetchUserById.pending, handlePending)
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedUser = action.payload;
      })
      .addCase(fetchUserById.rejected, handleRejected)
      .addCase(editUserById.pending, handlePending)
      .addCase(editUserById.fulfilled, (state, action) => {
        state.loading = false;
        state.usersList = state.usersList.map((user) =>
          user.id === action.payload.id ? action.payload : user
        );
      })
      .addCase(editUserById.rejected, handleRejected)
      .addCase(removeUser.pending, handlePending)
      .addCase(removeUser.fulfilled, (state, action) => {
        state.loading = false;
        state.usersList = state.usersList.filter(
          (user) => user.id !== action.payload.id
        );
      })
      
      .addCase(removeUser.rejected, handleRejected);
  },
});

// ===================== Selectors =====================
export const selectCurrentUser = (state) => state.auth.user;
export const selectToken = (state) => state.auth.token;
export const selectIsLoggedIn = (state) => state.auth.isLoggedIn;
export const selectLoading = (state) => state.auth.loading;
export const selectError = (state) => state.auth.error;
export const selectUsersList = (state) => state.auth.usersList;
export const selectSelectedUser = (state) => state.auth.selectedUser;

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;