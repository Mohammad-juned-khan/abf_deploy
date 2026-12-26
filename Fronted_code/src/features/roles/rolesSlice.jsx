import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  createRoleService,
  deleteRoleService,
  fetchRolesService,
  updateRoleService,
} from "../../Services/roleService";

export const fetchRoles = createAsyncThunk(
  "roles/fetchRoles",
  async (_, { rejectWithValue }) => {
    try {
      // Service returns ARRAY, not axios response
      const rolesArray = await fetchRolesService();

      if (!Array.isArray(rolesArray)) {
        throw new Error("Roles API did not return array");
      }

      const roles = rolesArray.map((role) => {
        let permissions = [];

        if (typeof role.permissions === "string") {
          try {
            permissions = JSON.parse(role.permissions);
          } catch {
            permissions = role.permissions.split(",").map((p) => p.trim());
          }
        } else if (Array.isArray(role.permissions)) {
          permissions = role.permissions;
        }

        return { ...role, permissions };
      });

      return roles; // RETURN ARRAY
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message || { message: error.message },
      );
    }
  },
);

//  CREATE ROLES
export const createRole = createAsyncThunk(
  "roles/createRole",
  async (roleData, { rejectWithValue }) => {
    try {
      // Convert permissions array to JSON string as per API
      const payload = {
        ...roleData,
        permissions: JSON.stringify(roleData.permissions),
      };
     // console.log("Create role payload:", payload);

      const response = await createRoleService(payload);
      // Convert permissions back to array for consistency
      return {
        ...response.data,
        permissions: response.data.permissions
          ? JSON.parse(response.data.permissions)
          : [],
      };
    } catch (error) {
      console.error(
        "Create role error:",
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message || {
            message: error.message,
            code: error.code,
          },
      );
    }
  },
);
//  UPDATE ROLES
export const updateRole = createAsyncThunk(
  "roles/updateRole",
  async ({ role_id, roleData }, { rejectWithValue }) => {
    try {
      const response = await updateRoleService(role_id, roleData);

      return {
        ...response.data,
        permissions: response.data.permissions
          ? response.data.permissions.split(",") // convert back to array
          : [],
      };
    } catch (error) {
      console.error(
        "Update role error:",
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message || {
            message: error.message,
            code: error.code,
          },
      );
    }
  },
);
//  DELETE ROLES
export const deleteRole = createAsyncThunk(
  "roles/deleteRole",
  async (roleId, { rejectWithValue }) => {
   
    try {
      return await deleteRoleService({ roleId });
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

const rolesSlice = createSlice({
  name: "roles",
  initialState: {
    roles: [],
    loading: false,
    error: null,
  },
  reducers: {
    resetRolesState: (state) => {
      state.roles = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Roles
      .addCase(fetchRoles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRoles.fulfilled, (state, action) => {
        state.loading = false;
        state.roles = action.payload;
    
      })
      .addCase(fetchRoles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Role
      .addCase(createRole.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(createRole.fulfilled, (state, action) => {
        state.loading = false;
        const newRole = action.payload.role || action.meta.arg;
        // Always add new role at TOP so i used unshift (before i used delete)
        state.roles.unshift(newRole);
      })

      .addCase(createRole.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Role
      .addCase(updateRole.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(updateRole.fulfilled, (state, action) => {
        state.loading = false;
        const { role_id, roleData } = action.meta.arg; // what you sent to API

        const index = state.roles.findIndex((r) => r.role_id === role_id);
        if (index !== -1) {
          state.roles[index] = {
            ...state.roles[index],
            ...roleData, // apply updated fields from form
          };
        }
      })

      .addCase(updateRole.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Role
      .addCase(deleteRole.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteRole.fulfilled, (state, action) => {
        state.loading = false;
        const deletedId = action.meta.arg; // roleId you passed
        state.roles = state.roles.filter((r) => r.role_id !== deletedId);
      })

      .addCase(deleteRole.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetRolesState } = rolesSlice.actions;
export default rolesSlice.reducer;
