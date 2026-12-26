import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getCoreHeatMapDataService } from "../../Services/HealthCore/heatMapService";

/* ------------------ THUNK ------------------ */
export const getHeatMapCoreData = createAsyncThunk(
  "heatmap/getHeatMapCoreData",
  async (_, { rejectWithValue }) => {
    try {
      const data = await getCoreHeatMapDataService();
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

/* ------------------ SLICE ------------------ */
const heatMapSlice = createSlice({
  name: "heatmap",
  initialState: {
    data: null,
    loading: false,
    error: null,
  },

  reducers: {
    resetHeatMapState: (state) => {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      /* FETCH */
      .addCase(getHeatMapCoreData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getHeatMapCoreData.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(getHeatMapCoreData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetHeatMapState } = heatMapSlice.actions;
export default heatMapSlice.reducer;

// import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
// import { getCoreHeatMapDataService } from "../../Services/HealthCore/heatMapService";

// /* ------------------ THUNK ------------------ */
// export const getHeatMapCoreData = createAsyncThunk(
//   "heatmap/getHeatMapCoreData",
//   async (year, { rejectWithValue }) => {
//     try {
//       const data = await getCoreHeatMapDataService(year);
//       return data;
//     } catch (error) {
//       return rejectWithValue(
//         error?.response?.data?.message || error.message
//       );
//     }
//   }
// );

// /* ------------------ SLICE ------------------ */
// const heatMapSlice = createSlice({
//   name: "heatmap",
//   initialState: {
//     data: null,
//     loading: false,
//     error: null,
//   },

//   reducers: {
//     resetHeatMapState: (state) => {
//       state.data = null;
//       state.loading = false;
//       state.error = null;
//     },
//   },

//   extraReducers: (builder) => {
//     builder
//       /* FETCH */
//       .addCase(getHeatMapCoreData.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(getHeatMapCoreData.fulfilled, (state, action) => {
//         state.loading = false;
//         state.data = action.payload;
//       })
//       .addCase(getHeatMapCoreData.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       });
//   },
// });

// export const { resetHeatMapState } = heatMapSlice.actions;
// export default heatMapSlice.reducer;
