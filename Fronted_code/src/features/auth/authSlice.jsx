import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  forgotPasswordApi,
  loginUserApi,
  resetPasswordApi,
  sendOtpApi,
  verifyResetPasswordApi,
} from "../../Services/authService";

import { fetchMyPermissionsService } from "../../Services/permissionService";

// ----------------- Async Thunks -------------------

// Login User
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (data, thunkAPI) => {
    try {
      return await loginUserApi(data);
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          // err.response?.data ||
          "Invalid email or password",
      );
    }
  },
);

// Send OTP
export const sendOtp = createAsyncThunk(
  "auth/sendOtp",
  async (email, thunkAPI) => {
    try {
      return sendOtpApi(email);
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || "Failed to send OTP",
      );
    }
  },
);

// Forgot Password

export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (data, thunkAPI) => {
    try {
      return await forgotPasswordApi({ email: data.email });
    } catch (err) {
      //  ONLY backend message
      if (err.response?.data?.detail) {
        return thunkAPI.rejectWithValue(err.response.data.detail);
      }

      //  suppress URL / axios message
      return thunkAPI.rejectWithValue("Something went wrong");
    }
  },
);

// verify Reset otp
export const verifyResetPassword = createAsyncThunk(
  "auth/verify-reset-otp",
  async ({ email, otp }, thunkAPI) => {
    try {
      return await verifyResetPasswordApi({ email, otp });
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.detail || "Failed to verify otp",
      );
    }
  },
);

// Reset Password
export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async ({ token, new_password, confirm_password }, thunkAPI) => {
    try {
      return await resetPasswordApi({ token, new_password, confirm_password });
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.detail || "Failed to reset password",
      );
    }
  },
);

// Check Auth Status
export const checkAuthStatus = createAsyncThunk(
  "auth/checkAuthStatus",
  async (_, { rejectWithValue }) => {
    try {
      const access_token = localStorage.getItem("access_token");
      const userStr = localStorage.getItem("user");

      if (!access_token || !userStr) {
        return rejectWithValue("No token found");
      }

      let user;
      try {
        user = JSON.parse(userStr);
      } catch (err) {
        return rejectWithValue("Invalid user data");
      }

      return { access_token, user };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

//  Fetch My Permissions (RBAC)
export const fetchMyPermissions = createAsyncThunk(
  "auth/fetchMyPermissions",
  async (_, thunkAPI) => {
    try {
      const res = await fetchMyPermissionsService();
      return res.permissions || [];
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.detail || "Failed to load permissions",
      );
    }
  },
);

// ----------------- Slice -------------------
const authSlice = createSlice({
  name: "auth",

  initialState: {
    user: (() => {
      const userStr = localStorage.getItem("user");
      try {
        return userStr ? JSON.parse(userStr) : null;
      } catch {
        return null;
      }
    })(),
    token: localStorage.getItem("access_token") || null,
    loading: false,
    error: null,
    isAuthenticated: !!localStorage.getItem("access_token"),

    //  RBAC Permissions Stored Here
    finalPermissions: JSON.parse(localStorage.getItem("permissions")) || [],
  },

  reducers: {
    // Logout user and clear state
    logoutUser: (state) => {
      state.user = null;
      state.token = null;
      state.loading = false;
      state.error = null;
      state.isAuthenticated = false;
      state.finalPermissions = [];

      // state.finalPermissions = []; //

      localStorage.removeItem("access_token");
      localStorage.removeItem("user");

      // localStorage.removeItem('permissions'); ///
    },
  },

  extraReducers: (builder) => {
    builder
      // ----- Login -----
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.access_token;
        state.isAuthenticated = true;

        localStorage.setItem("access_token", action.payload.access_token);
        localStorage.setItem("user", JSON.stringify(action.payload.user));

        const perms = action.payload.user.permissions || [];

        state.finalPermissions = perms;
        localStorage.setItem("permissions", JSON.stringify(perms));
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ----- Send OTP -----
      .addCase(sendOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendOtp.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(sendOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ----- Forgot Password -----
      .addCase(forgotPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(forgotPassword.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ----- Reset Password -----
      .addCase(resetPassword.pending, (state) => {
        state.loading = true;
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ----- Verify Reset otp -----
      .addCase(verifyResetPassword.pending, (state) => {
        state.loading = true;
      })
      .addCase(verifyResetPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(verifyResetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ----- Check Auth Status -----
      .addCase(checkAuthStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkAuthStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.access_token;
      })
      .addCase(checkAuthStatus.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;

        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
      })

      //  Store final RBAC Permissions
      .addCase(fetchMyPermissions.fulfilled, (state, action) => {
        state.finalPermissions = action.payload || [];
      })
      .addCase(fetchMyPermissions.rejected, (state) => {
        state.finalPermissions = [];
      });
  },
});

export const { logoutUser } = authSlice.actions;
export default authSlice.reducer;
