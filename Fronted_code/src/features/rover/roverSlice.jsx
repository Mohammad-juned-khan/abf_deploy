import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  RoverDataService,
  createRoverMaintenanceInstantService,
  createRoverMaintenanceResolvedService,
  createRoverMaintenanceScheduleService,
} from "../../Services/RoverService/roverService";

//  FETCH ROVER DATA

export const fetchRoverData = createAsyncThunk(
  "rover/fetchRoverData",
  async (_, { rejectWithValue }) => {
    try {
      return await RoverDataService();
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message,
      );
    }
  },
);

//  CREATE ROVER MAINTENANCE (INSTANT)

export const createRoverMaintenanceInstant = createAsyncThunk(
  "rover/createRoverMaintenanceInstant",
  async ({ defect_id, data }, { rejectWithValue }) => {
    try {
      return await createRoverMaintenanceInstantService(defect_id, data);
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message,
      );
    }
  },
);

//  CREATE ROVER MAINTENANCE (SCHEDULE)

export const createRoverMaintenanceSchedule = createAsyncThunk(
  "rover/createRoverMaintenanceSchedule",
  async ({ defect_id, data }, { rejectWithValue }) => {
    try {
      return await createRoverMaintenanceScheduleService(defect_id, data);
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message,
      );
    }
  },
);

export const createRoverMaintenanceResolved = createAsyncThunk(
  "rover/createRoverMaintenanceResolved",
  async ({ defect_id, data }, { rejectWithValue }) => {
    try {
      return await createRoverMaintenanceResolvedService(defect_id, data);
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

const roverSlice = createSlice({
  name: "roverData",

  initialState: {
    loading: false,
    error: null,

    roverData: [], // list data
    createdData: null, // maintenance response
  },

  reducers: {
    resetRoverDataState: (state) => {
      state.loading = false;
      state.error = null;
      state.roverData = [];
      state.createdData = null;
    },
  },

  extraReducers: (builder) => {
    builder
      /* -------- FETCH ROVER -------- */
      .addCase(fetchRoverData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRoverData.fulfilled, (state, action) => {
        state.loading = false;
        state.roverData = action.payload;
      })
      .addCase(fetchRoverData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* -------- INSTANT MAINTENANCE -------- */
      .addCase(createRoverMaintenanceInstant.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRoverMaintenanceInstant.fulfilled, (state, action) => {
        state.loading = false;
        state.createdData = action.payload;
      })
      .addCase(createRoverMaintenanceInstant.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* -------- SCHEDULE MAINTENANCE -------- */
      .addCase(createRoverMaintenanceSchedule.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRoverMaintenanceSchedule.fulfilled, (state, action) => {
        state.loading = false;
        state.createdData = action.payload;
      })
      .addCase(createRoverMaintenanceSchedule.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // create schedule Resolved
      .addCase(createRoverMaintenanceResolved.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRoverMaintenanceResolved.fulfilled, (state, action) => {
        state.loading = false;
        state.createdData = action.payload;
      })
      .addCase(createRoverMaintenanceResolved.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

//  EXPORTS

export const { resetRoverDataState } = roverSlice.actions;
export default roverSlice.reducer;
