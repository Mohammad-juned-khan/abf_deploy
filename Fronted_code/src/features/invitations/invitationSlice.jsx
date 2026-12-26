import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  cancelInvitationService,
  fetchPendingInvitationsService,
} from "../../Services/invitationService";

//  FETCH PENDING INVITATIONS
export const fetchPendingInvitations = createAsyncThunk(
  "invitations/pending",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchPendingInvitationsService();
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message,
      );
    }
  },
);

export const cancelInvitation = createAsyncThunk(
  "invitations/cancel",
  async (invitation_id, { rejectWithValue }) => {
    try {
      return await cancelInvitationService(invitation_id);
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message,
      );
    }
  },
);

// ================== Slice ==================
const invitationsSlice = createSlice({
  name: "invitations",
  initialState: {
    invitations: [],
    list: [],
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get All Pending Invitations
      .addCase(fetchPendingInvitations.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPendingInvitations.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })

      .addCase(fetchPendingInvitations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(cancelInvitation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(cancelInvitation.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage =
          action.payload?.message || "Invitation cancelled";

        const cancelledId = action.meta.arg;

        state.list.invitations = state.list.invitations.filter(
          (inv) => inv.id !== cancelledId && inv.invitation_id !== cancelledId,
        );
      })

      .addCase(cancelInvitation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearMessages } = invitationsSlice.actions;
export default invitationsSlice.reducer;
