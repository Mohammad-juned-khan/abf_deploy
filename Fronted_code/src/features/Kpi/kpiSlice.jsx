import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import {
  fetchActiveUsers,
  fetchPendingInvitations,
  fetchTotalUsers,
} from '../../Services/kpiService';

export const getTotalUsers = createAsyncThunk('kpi/totalUsers', async () => {
  return await fetchTotalUsers();
});

export const getActiveUsers = createAsyncThunk('kpi/activeUsers', async () => {
  return await fetchActiveUsers();
});

export const getPendingInvitations = createAsyncThunk(
  'kpi/pendingInvitations',
  async () => {
    return await fetchPendingInvitations();
  }
);

const kpiSlice = createSlice({
  name: 'kpi',
  initialState: {
    totalUsers: 0,
    activeUsers: 0,
    pendingInvitations: 0,
    loading: false,
    error: null,
  },
  extraReducers: (builder) => {
    builder
      // TOTAL USERS
      .addCase(getTotalUsers.pending, (state) => {
        state.loading = true;
      })
      .addCase(getTotalUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.totalUsers = action.payload.total_users || 0;
      })
      .addCase(getTotalUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ACTIVE USERS
      .addCase(getActiveUsers.pending, (state) => {
        state.loading = true;
      })
      .addCase(getActiveUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.activeUsers = action.payload.active_users || 0;
      })
      .addCase(getActiveUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // PENDING INVITES
      .addCase(getPendingInvitations.pending, (state) => {
        state.loading = true;
      })
      .addCase(getPendingInvitations.fulfilled, (state, action) => {
        state.loading = false;
        state.pendingInvitations = action.payload.pending_invitations || 0;
      })
      .addCase(getPendingInvitations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default kpiSlice.reducer;
