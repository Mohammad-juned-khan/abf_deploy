import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  createFtaMaintenanceInstantService,
  createFtaMaintenanceResolvedService,
  createFtaMaintenanceScheduleService,
  fetchFtaDateForMaintenanceScheduleService,
  fetchFtaService,
} from "../../Services/FtaService/ftaService";

export const fetchFta = createAsyncThunk(
  "fta/fetchFta",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchFtaService();
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  },
);

// createFtaMaintenanceInstantService

export const createFtaMaintenanceInstant = createAsyncThunk(
  "fta/createFtaMaintenanceInstant",
  async ({ defect_id, data }, { rejectWithValue }) => {
    try {
      return await createFtaMaintenanceInstantService(defect_id, data);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

// createFtaMaintenanceSchedule

export const createFtaMaintenanceSchedule = createAsyncThunk(
  "fta/createFtaMaintenanceSchedule",
  async ({ defect_id, data }, { rejectWithValue }) => {
    try {
      return await createFtaMaintenanceScheduleService(defect_id, data);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

export const createFtaMaintenanceResolved = createAsyncThunk(
  "fta/createFtaMaintenanceResolved",
  async ({ defect_id, data }, { rejectWithValue }) => {
    try {
      return await createFtaMaintenanceResolvedService(defect_id, data);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

// GET DATE FOR MAINTENANCE SCHEDULE

export const fetchFtaDateForMaintenance = createAsyncThunk(
  "fta/fetchFtaDateForMaintenance",
  async (section_no, { rejectWithValue }) => {
    try {
      const res = await fetchFtaDateForMaintenanceScheduleService(section_no);

      return res;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message,
      );
    }
  },
);

// slice

const FtaSlice = createSlice({
  name: "ftaData",

  initialState: {
    loading: false,
    error: null,

    ftaData: [],
    createdData: null,
    maintenanceScheduleDates: [],
  },
  reducers: {
    resetFtaDataState: (state) => {
      state.loading = false;
      state.error = null;

      state.ftaData = [];
      state.createdData = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // get fta
      .addCase(fetchFta.pending, (state) => {
        state.loading = state.ftaData.length === 0;
        state.error = null;
      })
      .addCase(fetchFta.fulfilled, (state, action) => {
        state.loading = false;
        state.ftaData = action.payload;
      })
      .addCase(fetchFta.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // create instant

      .addCase(createFtaMaintenanceInstant.pending, (state) => {
        state.error = null;
      })
      .addCase(createFtaMaintenanceInstant.fulfilled, (state, action) => {
        state.loading = false;
        state.createdData = action.payload;
      })
      .addCase(createFtaMaintenanceInstant.rejected, (state, action) => {
        // error is shown by the calling component
      })

      // create schedule

      .addCase(createFtaMaintenanceSchedule.pending, (state) => {
        state.error = null;
      })
      .addCase(createFtaMaintenanceSchedule.fulfilled, (state, action) => {
        state.loading = false;
        state.createdData = action.payload;
      })
      .addCase(createFtaMaintenanceSchedule.rejected, (state, action) => {
        // error is shown by the calling component
      })

      // create schedule Resolved

      .addCase(createFtaMaintenanceResolved.pending, (state) => {
        state.error = null;
      })
      .addCase(createFtaMaintenanceResolved.fulfilled, (state, action) => {
        state.loading = false;
        state.createdData = action.payload;
      })
      .addCase(createFtaMaintenanceResolved.rejected, (state, action) => {
        // error is shown by the calling component
      })

      // fetch fta data maintenance schedule date
      .addCase(fetchFtaDateForMaintenance.pending, (state) => {
        state.error = null;
      })

      .addCase(fetchFtaDateForMaintenance.fulfilled, (state, action) => {
        state.loading = false;
        state.maintenanceScheduleDates =
          action.payload?.future_maintenance_dates || [];
      })

      .addCase(fetchFtaDateForMaintenance.rejected, (state, action) => {
        // error is shown by the calling component
      });
  },
});

// EXPORT ACTIONS
export const { resetFtaDataState } = FtaSlice.actions;

// EXPORT REDUCER
export default FtaSlice.reducer;
