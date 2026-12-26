import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { DashboardShiftInfoService } from "../../Services/ShiftInfo/shiftInfoService";

// ================= THUNK =================
export const fetchDashboardShiftInfo = createAsyncThunk(
  "shiftInfo/fetchDashboardShiftInfo",
  async (_, { rejectWithValue }) => {
    try {
      return await DashboardShiftInfoService();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

// ================= SLICE =================
const shiftInfoSlice = createSlice({
  name: "shiftInfo",
  initialState: {
    data: null,
    loading: false,
    error: null,
  },
  reducers: {
    resetShiftInfoState(state) {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardShiftInfo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardShiftInfo.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchDashboardShiftInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetShiftInfoState } = shiftInfoSlice.actions;
export default shiftInfoSlice.reducer;
