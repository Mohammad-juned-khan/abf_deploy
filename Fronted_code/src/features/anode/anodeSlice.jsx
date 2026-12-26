import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  AnodePacketData,
  fetchAnodeDetailsServices,
  updateAnodeDetailsService,
  updateAnodePacketDetailsService,
} from "../../Services/AnodeService/anodePacketService";

// get anode packet list
export const fetchAnodePackets = createAsyncThunk(
  "anode/fetchAnodePackets",
  async (_, { rejectWithValue }) => {
    try {
      return await AnodePacketData();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

// get anode details
export const fetchAnodeDetails = createAsyncThunk(
  "anode/fetchAnodeDetails",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchAnodeDetailsServices();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

// update anode details
export const updateAnodeDetails = createAsyncThunk(
  "anode/updateAnodeDetails",
  async (updateData, { rejectWithValue }) => {
    try {
      return await updateAnodeDetailsService(updateData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

// update anode packet details
export const updateAnodePacketDetails = createAsyncThunk(
  "anode/updateAnodePacketDetails",
  async (updateData, { rejectWithValue }) => {
    try {
      return await updateAnodePacketDetailsService(updateData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

//  SLICE

const anodeSlice = createSlice({
  name: "anode",
  initialState: {
    anodeDetails: [],
    anodePackets: [],
    loading: false,
    error: null,
    success: false,
  },
  reducers: {
    resetAnodeState: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
    },
  },
  extraReducers: (builder) => {
    builder

      // FETCH PACKETS
      .addCase(fetchAnodePackets.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAnodePackets.fulfilled, (state, action) => {
        state.loading = false;
        state.anodePackets = action.payload;
      })
      .addCase(fetchAnodePackets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // FETCH DETAILS
      .addCase(fetchAnodeDetails.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAnodeDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.anodeDetails = action.payload;
      })
      .addCase(fetchAnodeDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // UPDATE DETAILS
      .addCase(updateAnodeDetails.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateAnodeDetails.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(updateAnodeDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // UPDATE PACKET DETAILS
      .addCase(updateAnodePacketDetails.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateAnodePacketDetails.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(updateAnodePacketDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetAnodeState } = anodeSlice.actions;
export default anodeSlice.reducer;
