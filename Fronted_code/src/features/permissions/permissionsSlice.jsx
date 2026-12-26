import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  checkUserPermissionService,
  fetchAllPermissionsService,
  fetchMyPermissionsService,
  fetchRolePermissionsService,
  fetchUserPermissionsService,
  updateRolePermissionsService,
} from "../../Services/permissionService";

// ================= Thunks =================

// Get all permissions
export const fetchAllPermissions = createAsyncThunk(
  "permissions/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchAllPermissionsService();
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message,
      );
    }
  },
);

// Get user permissions
export const fetchUserPermissions = createAsyncThunk(
  "permissions/fetchUser",
  async (userId, { rejectWithValue }) => {
    try {
      return await fetchUserPermissionsService(userId);
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message,
      );
    }
  },
);

// Get role permissions
export const fetchRolePermissions = createAsyncThunk(
  "permissions/fetchRole",
  async (roleId, { rejectWithValue }) => {
    try {
      return await fetchRolePermissionsService(roleId);
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message,
      );
    }
  },
);

// Update role permissions
export const updateRolePermissions = createAsyncThunk(
  "permissions/updateRole",
  async ({ roleId, permissions }, { rejectWithValue }) => {
    try {
      return await updateRolePermissionsService(roleId, permissions);
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message,
      );
    }
  },
);

// Check user permission
export const checkUserPermission = createAsyncThunk(
  "permissions/checkUser",
  async ({ userId, permission }, { rejectWithValue }) => {
    try {
      return await checkUserPermissionService(userId, permission);
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message,
      );
    }
  },
);

// Get my permissions
export const fetchMyPermissions = createAsyncThunk(
  "permissions/fetchMy",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchMyPermissionsService();
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message,
      );
    }
  },
);

// ================= Slice =================
const permissionSlice = createSlice({
  name: "permissions",
  initialState: {
    all: [],
    user: [],
    role: [],
    my: [],
    check: null,
    loading: false,
    error: null,
  },
  reducers: {
    //  ADD THIS
    setMyPermissions: (state, action) => {
      state.my = Array.isArray(action.payload) ? action.payload : [];
    },
  },
  extraReducers: (builder) => {
    builder

      // Get All
      .addCase(fetchAllPermissions.pending, (state) => {
        state.loading = true;
      })

      .addCase(fetchAllPermissions.fulfilled, (state, action) => {
        state.loading = false;

        state.all = Array.isArray(action.payload) ? action.payload : [];
      })

      .addCase(fetchAllPermissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get User

      .addCase(fetchUserPermissions.fulfilled, (state, action) => {
        const payload = action.payload;

        // backend returns array
        if (Array.isArray(payload)) {
          state.user = payload;
          return;
        }

        if (Array.isArray(payload?.permissions)) {
          state.user = payload.permissions;
          return;
        }

        // backend returns { allow_permissions: [] }
        if (Array.isArray(payload?.allow_permissions)) {
          state.user = payload.allow_permissions;
          return;
        }

        state.user = [];
      })

      // Get Role

      .addCase(fetchRolePermissions.fulfilled, (state, action) => {
        // state.role = action.payload?.permissions || [];

        state.role = Array.isArray(action.payload) ? action.payload : [];
      })

      // Update Role
      .addCase(updateRolePermissions.fulfilled, (state, action) => {
        state.role = action.payload;
      })

      // Check User
      .addCase(checkUserPermission.fulfilled, (state, action) => {
        state.check = action.payload;
      })

      // My Permissions (normalize always to array)
      .addCase(fetchMyPermissions.fulfilled, (state, action) => {
        if (Array.isArray(action.payload)) {
          state.my = action.payload;
        } else if (action.payload?.permissions) {
          state.my = action.payload.permissions;
        } else {
          state.my = [];
        }
      });
  },
});

// export default permissionSlice.reducer;

export const { setMyPermissions } = permissionSlice.actions;
export default permissionSlice.reducer;
