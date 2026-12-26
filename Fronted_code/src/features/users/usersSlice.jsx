// usersSlice.jsx
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { USER_ENDPOINTS } from "../../api/endpoints";

import toastService from "../../components/toastService";

import {
  deleteUserService,
  fetchUsersService,
  inviteUserService,
  inviteUserVerifyService,
  registerUserService,
  updateUserService,
  verifyOtpForRegisterService,
  fetchUserProfileService,
} from "../../Services/userService";

// ================== Thunks ==================
export const fetchUserProfile = createAsyncThunk(
  "users/fetchLoggedInProfile",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchUserProfileService();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch profile",
      );
    }
  },
);

// Invite User (Admin -> Send invite email)
export const inviteUser = createAsyncThunk(
  "users/invite",
  async (data, thunkAPI) => {
    const state = thunkAPI.getState();
    const token = state.auth?.token; // adjust if your auth slice stores differently

    try {
      return await inviteUserService(data);
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          "Failed to invite user",
      );
    }
  },
);

// Verify Invite Link (used on Register page)
export const inviteUserVerify = createAsyncThunk(
  "users/inviteUserVerify",
  async (token, { rejectWithValue }) => {
    try {
      return await inviteUserVerifyService(token);
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          "Invalid or expired invite link",
      );
    }
  },
);

// verfiy otp for register user
export const registerUserVerify = createAsyncThunk(
  "users/verify",
  async ({ token, otp }, { rejectWithValue }) => {
    try {
      const result = await verifyOtpForRegisterService(token, otp);
      return result;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail || "Failed to verify OTP for registration",
      );
    }
  },
);

// Register User
export const registerUser = createAsyncThunk(
  "users/registerUser",
  async (data, { rejectWithValue }) => {
    try {
      return await registerUserService(data);
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          "Registration failed",
      );
    }
  },
);

//  FETCH USERS
export const fetchUsers = createAsyncThunk(
  "users/management",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchUsersService();
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message,
      );
    }
  },
);

//  USER ACTION DELETE BUTTON
export const userActionDeletebtn = createAsyncThunk(
  "api/users/delete",
  async (userId, { rejectWithValue }) => {
    try {
      const url = USER_ENDPOINTS.DEACTIVATE(userId);

      const response = await deleteUserService(userId);
      return { userId, message: response.data?.message || "User deleted" };
    } catch (error) {
      // console.error("Delete error:", error.response?.data || error.message);
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

export const userActionUpdatebtn = createAsyncThunk(
  "api/users/update_user",
  async (
    { user_id, userupdatedData, allow_permissions = [], deny_permissions = [] },
    { rejectWithValue },
  ) => {
    try {
      return await updateUserService(
        user_id,
        userupdatedData,
        allow_permissions,
        deny_permissions,
      );
    } catch (error) {
      // console.error("User Updated Error:", error);

      const errorMessage =
        error.code === "ERR_NETWORK"
          ? "Network error: Unable to connect to the server."
          : error.response?.data?.message || "Failed to update User Details";

      toastService.error(errorMessage);
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

// ================== Slice ==================
const userSlice = createSlice({
  name: "users",
  initialState: {
    users: [],
    profile: null,
    loading: false,
    error: null,
    successMessage: null,
    loggedInProfile: null,
  },
  reducers: {
    clearMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder

      .addCase(fetchUserProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.loggedInProfile = action.payload; // ✅ store separately
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Verify invite
      .addCase(inviteUserVerify.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(inviteUserVerify.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(inviteUserVerify.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      //  OTP verification for registration
      .addCase(registerUserVerify.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUserVerify.fulfilled, (state, action) => {
        state.loading = false;
        state.otpVerified = true;
        state.verifiedUserData = action.payload;
      })
      .addCase(registerUserVerify.rejected, (state, action) => {
        state.loading = false;
        state.otpVerified = false;
        state.error =
          action.payload || "Failed to verify OTP. Please try again.";
      })

      // Invite user
      .addCase(inviteUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(inviteUser.fulfilled, (state) => {
        state.loading = false;
        state.successMessage = "User invited successfully!";
      })
      .addCase(inviteUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Register user
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
        state.successMessage = "User registered successfully!";
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get All Users
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
      })

      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        // Ensure state.users is always an array
        state.users = Array.isArray(action.payload.users)
          ? action.payload.users
          : [];
      })

      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(userActionDeletebtn.fulfilled, (state, action) => {
        state.loading = false;
        const { userId } = action.payload;

        if (!Array.isArray(state.users)) {
          state.users = []; // fallback safety
        }

        state.users = state.users.filter((u) => u.user_id !== userId);
      })

      .addCase(userActionDeletebtn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(userActionDeletebtn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to delete user";
      })
      // User action update btn
      .addCase(userActionUpdatebtn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(userActionUpdatebtn.fulfilled, (state, action) => {
        state.loading = false;
        const updatedUser = action.payload;

        if (!Array.isArray(state.users)) {
          state.users = []; // fallback safety
        }

        const index = state.users.findIndex(
          (u) => u.user_id === updatedUser.user_id,
        );
        if (index !== -1) {
          state.users[index] = { ...state.users[index], ...updatedUser };
        } else {
          state.users.push(updatedUser);
        }
      })

      .addCase(userActionUpdatebtn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearMessages } = userSlice.actions;
export default userSlice.reducer;

//17-feb
// // usersSlice.jsx
// import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
// import { USER_ENDPOINTS } from "../../api/endpoints";

// import toastService from "../../components/toastService";

// import {
//   deleteUserService,
//   fetchUsersService,
//   inviteUserService,
//   inviteUserVerifyService,
//   registerUserService,
//   updateUserService,
//   verifyOtpForRegisterService,
// } from "../../Services/userService";

// // ================== Thunks ==================

// // Invite User (Admin -> Send invite email)
// export const inviteUser = createAsyncThunk(
//   "users/invite",
//   async (data, thunkAPI) => {
//     const state = thunkAPI.getState();
//     const token = state.auth?.token; // adjust if your auth slice stores differently

//     try {
//       return await inviteUserService(data);
//     } catch (err) {
//       return thunkAPI.rejectWithValue(
//         err.response?.data?.detail ||
//           err.response?.data?.message ||
//           "Failed to invite user",
//       );
//     }
//   },
// );

// // Verify Invite Link (used on Register page)
// export const inviteUserVerify = createAsyncThunk(
//   "users/inviteUserVerify",
//   async (token, { rejectWithValue }) => {
//     try {
//       return await inviteUserVerifyService(token);
//     } catch (err) {
//       return rejectWithValue(
//         err.response?.data?.detail ||
//           err.response?.data?.message ||
//           "Invalid or expired invite link",
//       );
//     }
//   },
// );

// // verfiy otp for register user
// export const registerUserVerify = createAsyncThunk(
//   "users/verify",
//   async ({ token, otp }, { rejectWithValue }) => {
//     try {
//       const result = await verifyOtpForRegisterService(token, otp);
//       return result;
//     } catch (err) {
//       return rejectWithValue(
//         err.response?.data?.detail || "Failed to verify OTP for registration",
//       );
//     }
//   },
// );

// // Register User
// export const registerUser = createAsyncThunk(
//   "users/registerUser",
//   async (data, { rejectWithValue }) => {
//     try {
//       return await registerUserService(data);
//     } catch (err) {
//       return rejectWithValue(
//         err.response?.data?.detail ||
//           err.response?.data?.message ||
//           "Registration failed",
//       );
//     }
//   },
// );

// //  FETCH USERS
// export const fetchUsers = createAsyncThunk(
//   "users/management",
//   async (_, { rejectWithValue }) => {
//     try {
//       return await fetchUsersService();
//     } catch (err) {
//       return rejectWithValue(
//         err.response?.data?.detail ||
//           err.response?.data?.message ||
//           err.message,
//       );
//     }
//   },
// );

// //  USER ACTION DELETE BUTTON
// export const userActionDeletebtn = createAsyncThunk(
//   "api/users/delete",
//   async (userId, { rejectWithValue }) => {
//     try {
//       const url = USER_ENDPOINTS.DEACTIVATE(userId);

//       const response = await deleteUserService(userId);
//       return { userId, message: response.data?.message || "User deleted" };
//     } catch (error) {
//       // console.error("Delete error:", error.response?.data || error.message);
//       return rejectWithValue(
//         error.response?.data?.detail ||
//           error.response?.data?.message ||
//           error.message,
//       );
//     }
//   },
// );

// export const userActionUpdatebtn = createAsyncThunk(
//   "api/users/update_user",
//   async (
//     { user_id, userupdatedData, allow_permissions = [], deny_permissions = [] },
//     { rejectWithValue },
//   ) => {
//     try {
//       return await updateUserService(
//         user_id,
//         userupdatedData,
//         allow_permissions,
//         deny_permissions,
//       );
//     } catch (error) {
//       // console.error("User Updated Error:", error);

//       const errorMessage =
//         error.code === "ERR_NETWORK"
//           ? "Network error: Unable to connect to the server."
//           : error.response?.data?.message || "Failed to update User Details";

//       toastService.error(errorMessage);
//       return rejectWithValue(
//         error.response?.data?.detail ||
//           error.response?.data?.message ||
//           error.message,
//       );
//     }
//   },
// );

// // ================== Slice ==================
// const userSlice = createSlice({
//   name: "users",
//   initialState: {
//     users: [],
//     profile: null,
//     loading: false,
//     error: null,
//     successMessage: null,
//   },
//   reducers: {
//     clearMessages: (state) => {
//       state.error = null;
//       state.successMessage = null;
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       // Verify invite
//       .addCase(inviteUserVerify.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(inviteUserVerify.fulfilled, (state) => {
//         state.loading = false;
//       })
//       .addCase(inviteUserVerify.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })

//       //  OTP verification for registration
//       .addCase(registerUserVerify.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(registerUserVerify.fulfilled, (state, action) => {
//         state.loading = false;
//         state.otpVerified = true;
//         state.verifiedUserData = action.payload;
//       })
//       .addCase(registerUserVerify.rejected, (state, action) => {
//         state.loading = false;
//         state.otpVerified = false;
//         state.error =
//           action.payload || "Failed to verify OTP. Please try again.";
//       })

//       // Invite user
//       .addCase(inviteUser.pending, (state) => {
//         state.loading = true;
//       })
//       .addCase(inviteUser.fulfilled, (state) => {
//         state.loading = false;
//         state.successMessage = "User invited successfully!";
//       })
//       .addCase(inviteUser.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })

//       // Register user
//       .addCase(registerUser.pending, (state) => {
//         state.loading = true;
//       })
//       .addCase(registerUser.fulfilled, (state, action) => {
//         state.loading = false;
//         state.profile = action.payload;
//         state.successMessage = "User registered successfully!";
//       })
//       .addCase(registerUser.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })
//       // Get All Users
//       .addCase(fetchUsers.pending, (state) => {
//         state.loading = true;
//       })

//       .addCase(fetchUsers.fulfilled, (state, action) => {
//         state.loading = false;
//         // Ensure state.users is always an array
//         state.users = Array.isArray(action.payload.users)
//           ? action.payload.users
//           : [];
//       })

//       .addCase(fetchUsers.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })

//       .addCase(userActionDeletebtn.fulfilled, (state, action) => {
//         state.loading = false;
//         const { userId } = action.payload;

//         if (!Array.isArray(state.users)) {
//           state.users = []; // fallback safety
//         }

//         state.users = state.users.filter((u) => u.user_id !== userId);
//       })

//       .addCase(userActionDeletebtn.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(userActionDeletebtn.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload || "Failed to delete user";
//       })
//       // User action update btn
//       .addCase(userActionUpdatebtn.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })

//       .addCase(userActionUpdatebtn.fulfilled, (state, action) => {
//         state.loading = false;
//         const updatedUser = action.payload;

//         if (!Array.isArray(state.users)) {
//           state.users = []; // fallback safety
//         }

//         const index = state.users.findIndex(
//           (u) => u.user_id === updatedUser.user_id,
//         );
//         if (index !== -1) {
//           state.users[index] = { ...state.users[index], ...updatedUser };
//         } else {
//           state.users.push(updatedUser);
//         }
//       })

//       .addCase(userActionUpdatebtn.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       });
//   },
// });

// export const { clearMessages } = userSlice.actions;
// export default userSlice.reducer;
