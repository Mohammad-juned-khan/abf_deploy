import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  getRoverInitiationsService,
  createRoverInitiateService,
  closeRoverInitiateService,
  getSectionMasterService,
  getShiftMasterService,
  editRoverInitiateService,
} from "../../Services/RoverInitiateService/roverInitiateService";

//  FETCH SECTION MASTER

export const fetchSectionMaster = createAsyncThunk(
  "roverInitiate/fetchSectionMaster",
  async (_, { rejectWithValue }) => {
    try {
      return await getSectionMasterService();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

//  FETCH SHIFT MASTER

export const fetchShiftMaster = createAsyncThunk(
  "roverInitiate/fetchShiftMaster",
  async (_, { rejectWithValue }) => {
    try {
      return await getShiftMasterService();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

//  FETCH ROVER INITIATIONS

export const fetchRoverInitiations = createAsyncThunk(
  "roverInitiate/fetchRoverInitiations",
  async (_, { rejectWithValue }) => {
    try {
      return await getRoverInitiationsService();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

//  CREATE ROVER INITIATE

export const createRoverInitiate = createAsyncThunk(
  "roverInitiate/createRoverInitiate",
  async (data, { rejectWithValue }) => {
    try {
      return await createRoverInitiateService(data);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

//  EDIT ROVER INITIATE

export const editRoverInitiate = createAsyncThunk(
  "roverInitiate/editRoverInitiate",
  async ({ initiation_id, data }, { rejectWithValue }) => {
    try {
      return await editRoverInitiateService(initiation_id, data);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

//  CLOSE ROVER INITIATE

export const closeRoverInitiate = createAsyncThunk(
  "roverInitiate/closeRoverInitiate",
  async (initiation_id, { rejectWithValue }) => {
    try {
      return await closeRoverInitiateService(initiation_id);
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

const roverInitiateSlice = createSlice({
  name: "roverInitiate",

  initialState: {
    loading: false,
    error: null,

    initiations: [], // list of initiations
    createdInitiation: null, // create response
    closedInitiation: null, // close response

    sectionList: [], // ✅ NEW
    shiftList: [], // ✅ NEW
    updatedInitiation: null,
  },

  reducers: {
    resetRoverInitiateState: (state) => {
      state.loading = false;
      state.error = null;
      state.initiations = [];
      state.createdInitiation = null;
      state.closedInitiation = null;
      state.sectionList = [];
      state.shiftList = [];
      state.updatedInitiation = null;
    },
  },

  extraReducers: (builder) => {
    builder

      /* -------- SECTION MASTER -------- */
      .addCase(fetchSectionMaster.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSectionMaster.fulfilled, (state, action) => {
        state.loading = false;
        state.sectionList = action.payload;
      })
      .addCase(fetchSectionMaster.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* -------- SHIFT MASTER -------- */
      .addCase(fetchShiftMaster.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchShiftMaster.fulfilled, (state, action) => {
        state.loading = false;
        state.shiftList = action.payload;
      })
      .addCase(fetchShiftMaster.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* -------- FETCH INITIATIONS -------- */
      .addCase(fetchRoverInitiations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRoverInitiations.fulfilled, (state, action) => {
        state.loading = false;
        state.initiations = action.payload;
      })
      .addCase(fetchRoverInitiations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* -------- CREATE INITIATE -------- */
      .addCase(createRoverInitiate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRoverInitiate.fulfilled, (state, action) => {
        state.loading = false;
        state.createdInitiation = action.payload;
      })
      .addCase(createRoverInitiate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* -------- EDIT INITIATE -------- */
      .addCase(editRoverInitiate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(editRoverInitiate.fulfilled, (state, action) => {
        state.loading = false;

        const updated = action.payload;
        const index = state.initiations.findIndex(
          (item) => item.id === updated.id,
        );

        if (index !== -1) {
          state.initiations[index] = {
            ...state.initiations[index],
            ...updated,
          };
        }
      })

      .addCase(editRoverInitiate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* -------- CLOSE INITIATE -------- */
      .addCase(closeRoverInitiate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(closeRoverInitiate.fulfilled, (state, action) => {
        state.loading = false;
        state.closedInitiation = action.payload;
      })
      .addCase(closeRoverInitiate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

//  EXPORTS

export const { resetRoverInitiateState } = roverInitiateSlice.actions;
export default roverInitiateSlice.reducer;
