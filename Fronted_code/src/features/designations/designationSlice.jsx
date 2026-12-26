import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  createDesignationService,
  deleteDesignationService,
  fetchDesignationsService,
  updateDesignationService,
} from "../../Services/designationService";

//  FETCH DESIGNATIONS
export const fetchDesignations = createAsyncThunk(
  "designations/fetchDesignations",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchDesignationsService();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);
//  CREATE DESIGNATIONS
export const createDesignation = createAsyncThunk(
  "designations/createDesignation",
  async (designationData, { rejectWithValue }) => {
    try {
      return await createDesignationService(designationData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);
//  UPDATE DESIGNATIONS
export const updateDesignation = createAsyncThunk(
  "designations/updateDesignation",
  async ({ designation_id, designationData }, { rejectWithValue }) => {
    try {
      return await updateDesignationService(designation_id, designationData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);
//  DELETE DESIGNATIONS
export const deleteDesignation = createAsyncThunk(
  "designations/deleteDesignation",
  async (designation_id, { rejectWithValue }) => {
    try {
      return await deleteDesignationService({ designation_id });
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

// Slice
const designationSlice = createSlice({
  name: "designations",
  initialState: {
    designations: [],
    loading: false,
    error: null,
  },
  reducers: {
    resetDesignationsState: (state) => {
      state.designations = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Designations
      .addCase(fetchDesignations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchDesignations.fulfilled, (state, action) => {
        state.loading = false;
        // Normalize: always keep it an array
        state.designations = Array.isArray(action.payload)
          ? action.payload
          : Array.isArray(action.payload.designations)
            ? action.payload.designations
            : [];
      })

      .addCase(fetchDesignations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Designation
      .addCase(createDesignation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(createDesignation.fulfilled, (state, action) => {
        state.loading = false;
        const newDesignation =
          action.payload.designation || // if wrapped
          action.meta.arg;
        state.designations.push(newDesignation);
      })

      .addCase(createDesignation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Designation
      .addCase(updateDesignation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(updateDesignation.fulfilled, (state, action) => {
        state.loading = false;

        // Backend only returned message, so we use the data we sent
        const updatedData = action.meta.arg.designationData;
        const designation_id = action.meta.arg.designation_id;

        const index = state.designations.findIndex(
          (d) => String(d.designation_id) === String(designation_id),
        );

        if (index !== -1) {
          state.designations[index] = {
            ...state.designations[index],
            ...updatedData, // apply new fields
          };
        }
      })

      .addCase(updateDesignation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Designation
      .addCase(deleteDesignation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(deleteDesignation.fulfilled, (state, action) => {
        state.loading = false;

        // Always fall back to the id you passed in the thunk
        const deletedId = action.meta.arg;
        state.designations = state.designations.filter(
          (d) => d.designation_id !== deletedId,
        );
      })

      .addCase(deleteDesignation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetDesignationsState } = designationSlice.actions;
export default designationSlice.reducer;
