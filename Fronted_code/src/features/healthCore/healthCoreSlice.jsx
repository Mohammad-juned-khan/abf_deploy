import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getHealthCoreDataService,
  CreateHealthCoreRemarkService,
} from "../../Services/HealthCore/healthCoreService";

export const getHealthCoreData = createAsyncThunk(
  "healthCore/getHealthCoreData",
  async ({section,year}, { rejectWithValue }) => {
    try {
      if (!section) throw new Error("Section is required");
      return await getHealthCoreDataService(section,year);
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail);
    }
  },
);

// Create
export const createHealthRemark = createAsyncThunk(
  "healthCore/createHealthRemark",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await CreateHealthCoreRemarkService(payload);
      return res;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || error.message);
    }
  },
);

const healthCoreSlice = createSlice({
  name: "healthCore",
  initialState: {
    loading: false,
    error: null,
    section: null,
    generatedAt: null,
    scores: [],
    conditions: [],
    dateWise: [],
    remarks: [],

    createdData: null,
  },

  reducers: {
    resetHealthCoreState: (state) => {
      Object.assign(state, {
        loading: false,
        error: null,
        section: null,
        generatedAt: null,
        scores: [],
        conditions: [],
        dateWise: [],
        remarks: [],
        createdData: null,
      });
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(getHealthCoreData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getHealthCoreData.fulfilled, (state, action) => {
        state.loading = false;

        const payload = action.payload || {};

        state.scores = payload.scores ?? [];
        state.conditions = payload.conditions ?? [];
        state.dateWise = payload.date_wise ?? [];

        // ✅ FIX: always store remarks as array
        state.remarks = Array.isArray(payload.remarks)
          ? payload.remarks
          : payload.remarks
            ? [payload.remarks]
            : [];

        state.section = payload.section ?? null;
        state.generatedAt = payload.generated_at ?? null;
      })

      .addCase(getHealthCoreData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch data";
        state.scores = [];
        state.conditions = [];
        state.dateWise = [];
      })

      // create remark

      .addCase(createHealthRemark.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(createHealthRemark.fulfilled, (state, action) => {
        state.loading = false;

        const { remark_text, remark_date } = action.meta.arg;

        const formattedRemark = `${remark_date} : ${remark_text}`;

        // ✅ push into remarks list
        state.remarks.unshift(formattedRemark);

        state.createdData = formattedRemark;
      })

      .addCase(createHealthRemark.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetHealthCoreState } = healthCoreSlice.actions;
export default healthCoreSlice.reducer;



//3-feb
// import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
// import {
//   getHealthCoreDataService,
//   CreateHealthCoreRemarkService,
// } from "../../Services/HealthCore/healthCoreService";

// export const getHealthCoreData = createAsyncThunk(
//   "healthCore/getHealthCoreData",
//   async (section, { rejectWithValue }) => {
//     try {
//       if (!section) throw new Error("Section is required");
//       return await getHealthCoreDataService(section);
//     } catch (error) {
//       return rejectWithValue(error.message);
//     }
//   },
// );

// // Create
// export const createHealthRemark = createAsyncThunk(
//   "healthCore/createHealthRemark",
//   async (payload, { rejectWithValue }) => {
//     try {
//       const res = await CreateHealthCoreRemarkService(payload);
//       return res;
//     } catch (error) {
//       return rejectWithValue(error.response?.data?.detail || error.message);
//     }
//   },
// );

// const healthCoreSlice = createSlice({
//   name: "healthCore",
//   initialState: {
//     loading: false,
//     error: null,
//     section: null,
//     generatedAt: null,
//     scores: [],
//     conditions: [],
//     dateWise: [],
//     remarks: [],

//     createdData: null,
//   },

//   reducers: {
//     resetHealthCoreState: (state) => {
//       Object.assign(state, {
//         loading: false,
//         error: null,
//         section: null,
//         generatedAt: null,
//         scores: [],
//         conditions: [],
//         dateWise: [],
//         remarks: [],
//         createdData: null,
//       });
//     },
//   },

//   extraReducers: (builder) => {
//     builder
//       .addCase(getHealthCoreData.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })

//       .addCase(getHealthCoreData.fulfilled, (state, action) => {
//         state.loading = false;

//         const payload = action.payload || {};

//         state.scores = payload.scores ?? [];
//         state.conditions = payload.conditions ?? [];
//         state.dateWise = payload.date_wise ?? [];

//         // ✅ FIX: always store remarks as array
//         state.remarks = Array.isArray(payload.remarks)
//           ? payload.remarks
//           : payload.remarks
//             ? [payload.remarks]
//             : [];

//         state.section = payload.section ?? null;
//         state.generatedAt = payload.generated_at ?? null;
//       })

//       .addCase(getHealthCoreData.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload || "Failed to fetch data";
//         state.scores = [];
//         state.conditions = [];
//         state.dateWise = [];
//       })

//       // create remark

//       .addCase(createHealthRemark.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })

//       .addCase(createHealthRemark.fulfilled, (state, action) => {
//         state.loading = false;

//         const { remark_text, remark_date } = action.meta.arg;

//         const formattedRemark = `${remark_date} : ${remark_text}`;

//         // ✅ push into remarks list
//         state.remarks.unshift(formattedRemark);

//         state.createdData = formattedRemark;
//       })

//       .addCase(createHealthRemark.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       });
//   },
// });

// export const { resetHealthCoreState } = healthCoreSlice.actions;
// export default healthCoreSlice.reducer;

// import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
// import {
//   getHealthCoreDataService,
//   CreateHealthCoreRemarkService,
// } from "../../Services/HealthCore/healthCoreService";

// export const getHealthCoreData = createAsyncThunk(
//   "healthCore/getHealthCoreData",
//   async (section, { rejectWithValue }) => {
//     try {
//       if (!section) throw new Error("Section is required");
//       return await getHealthCoreDataService(section);
//     } catch (error) {
//       return rejectWithValue(error.message);
//     }
//   },
// );

// // Create
// export const createHealthRemark = createAsyncThunk(
//   "healthCore/createHealthRemark",
//   async (payload, { rejectWithValue }) => {
//     try {
//       const res = await CreateHealthCoreRemarkService(payload);
//       return res;
//     } catch (error) {
//       return rejectWithValue(error.response?.data?.detail || error.message);
//     }
//   },
// );

// const healthCoreSlice = createSlice({
//   name: "healthCore",
//   initialState: {
//     loading: false,
//     error: null,
//     section: null,
//     generatedAt: null,
//     scores: [],
//     conditions: [],
//     dateWise: [],

//     createdData: null,
//   },

//   reducers: {
//     resetHealthCoreState: (state) => {
//       Object.assign(state, {
//         loading: false,
//         error: null,
//         section: null,
//         generatedAt: null,
//         scores: [],
//         conditions: [],
//         dateWise: [],
//         createdData: null,
//       });
//     },
//   },

//   extraReducers: (builder) => {
//     builder
//       .addCase(getHealthCoreData.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })

//       .addCase(getHealthCoreData.fulfilled, (state, action) => {
//         state.loading = false;

//         const payload = action.payload || {};

//         console.log("REDUX PAYLOAD:", payload);

//         state.scores = payload.scores ?? [];
//         state.conditions = payload.conditions ?? [];
//         state.dateWise = payload.date_wise ?? [];

//         state.section = payload.section ?? null;
//         state.generatedAt = payload.generated_at ?? null;
//       })
//       .addCase(getHealthCoreData.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload || "Failed to fetch data";
//         state.scores = [];
//         state.conditions = [];
//         state.dateWise = [];
//       })

//       // create remark

//       .addCase(createHealthRemark.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       // .addCase(createHealthRemark.fulfilled, (state, action) => {
//       //   state.loading = false;
//       //   state.createdData = action.payload;
//       //   state.remark = action.payload;
//       // })
//       .addCase(createHealthRemark.fulfilled, (state, action) => {
//         state.loading = false;

//         // store remark properly
//         state.createdData = {
//             remark_text: action.meta.arg.remark_text,
//         };
//       })
//       .addCase(createHealthRemark.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       });
//   },
// });

// export const { resetHealthCoreState } = healthCoreSlice.actions;
// export default healthCoreSlice.reducer;
