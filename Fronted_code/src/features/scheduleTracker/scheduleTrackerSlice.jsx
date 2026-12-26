import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  applyScheduleChangesService,
  createSchedulerActivityService,
  createScheduleReshedule,
  exportScheduleTrackerService,
  fetchScheduleTrackerSectionService,
  fetchScheduleTrackerService,
} from "../../Services/scheduleTrackerService";

// FETCH SECTION LIST
export const fetchScheduleTrackerSection = createAsyncThunk(
  "scheduleTracker/fetchSection",
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetchScheduleTrackerSectionService();
      return res;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

// FETCH TABLE DATA
export const fetchScheduleTracker = createAsyncThunk(
  "scheduleTracker/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetchScheduleTrackerService();

      return response.data; // backend returns { sections: [...] }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          "Failed to fetch schedule",
      );
    }
  },
);

// EXPORT EXCEL
export const exportScheduleTracker = createAsyncThunk(
  "scheduleTracker/export",
  async (_, { rejectWithValue }) => {
    try {
      const response = await exportScheduleTrackerService();
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          "Failed to export schedule",
      );
    }
  },
);

// RESCHEDULE CREATE
export const createReshedule = createAsyncThunk(
  "scheduleTracker/reschedule",
  async (payload, { rejectWithValue }) => {
    try {
      return await createScheduleReshedule(payload);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          "Failed to reschedule",
      );
    }
  },
);

// duct  createSchedulerActivityService
export const createSchedulerActivity = createAsyncThunk(
  "scheduleTracker/createSchedulerActivity",
  async (payload, { rejectWithValue }) => {
    try {
      return await createSchedulerActivityService(payload);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          "Failed to schedule duct",
      );
    }
  },
);

//APPLY SCHEDULER BTN ----// APPLY SCHEDULE CHANGES
export const applySchedule = createAsyncThunk(
  "scheduleTracker/apply",
  async (_, { rejectWithValue }) => {
    try {
      return await applyScheduleChangesService();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          "Failed to apply schedule",
      );
    }
  },
);

const scheduleTrackerSlice = createSlice({
  name: "scheduleTracker",

  initialState: {
    loading: false,
    exportLoading: false,
    error: null,
    data: [], // table data
    createdData: null, // reschedule response
    createDuctData: null, // duct data response
    sections: [], // dropdown list
    applyResponse: null,
  },

  reducers: {
    resetScheduleTrackerState(state) {
      state.data = [];
      state.sections = [];
      state.createdData = null;
      state.createDuctData = null;
      state.error = null;
      state.loading = false;
      state.exportLoading = false;
      state.applyResponse = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // FETCH SECTION LIST
      .addCase(fetchScheduleTrackerSection.fulfilled, (state, action) => {
        state.sections = action.payload;
      })

      // FETCH TABLE
      .addCase(fetchScheduleTracker.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchScheduleTracker.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchScheduleTracker.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // EXPORT
      .addCase(exportScheduleTracker.pending, (state) => {
        state.exportLoading = true;
      })
      .addCase(exportScheduleTracker.fulfilled, (state) => {
        state.exportLoading = false;
      })
      .addCase(exportScheduleTracker.rejected, (state, action) => {
        state.exportLoading = false;
        state.error = action.payload;
      })

      // CREATE RESCHEDULE
      .addCase(createReshedule.pending, (state) => {
        state.loading = true;
      })
      .addCase(createReshedule.fulfilled, (state, action) => {
        state.loading = false;
        state.createdData = action.payload;
      })
      .addCase(createReshedule.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // CREATE DUCT
      .addCase(createSchedulerActivity.pending, (state) => {
        state.loading = true;
      })
      .addCase(createSchedulerActivity.fulfilled, (state, action) => {
        state.loading = false;
        state.createDuctData = action.payload;
      })
      .addCase(createSchedulerActivity.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // APPLY
      .addCase(applySchedule.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(applySchedule.fulfilled, (state, action) => {
        state.loading = false;
        state.applyResponse = action.payload; // store apply result
      })
      .addCase(applySchedule.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetScheduleTrackerState } = scheduleTrackerSlice.actions;
export default scheduleTrackerSlice.reducer;
