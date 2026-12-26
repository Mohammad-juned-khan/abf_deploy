import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  getAnodeDetailsTableService,
  getAnodePacketDetailsTableService,
  getBottomSlabReplacementTableService,
  getBurnerCastingTableService,
  getCastIronRingReplacementTableService,
  getCorbelUPlateCastingTableService,
  getDprTableService,
  getErCleaningTableService,
  getFoldingDamperRepairTableService,
  getFtaDefectsTableService,
  getHeadwallCastingTableService,
  getMprTableService,
  getPeepHoleCoverReplacementTableService,
  getRoverDefectsTableService,
  getSectionMaintenanceTableService,
  getStandSheetTableService,
  getTopBlockReplacementTableService,
  getUsersTableService,
  getHealthScoreTableService,
  getHealthDatewiseTableService,
  getHealthConditionTableService,
  getFluewallReplacementHistoryTableService,
} from "../../Services/MasterDbService/masterDbService";

/* ================= REPORTS ================= */

//  MPR

export const getMprTable = createAsyncThunk(
  "masterDb/getMprTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getMprTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

// // DPR
export const getDprTable = createAsyncThunk(
  "masterDb/getDprTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getDprTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

/* ================= Health Report ================= */

/* ================= DEFECTS ================= */

export const getFtaDefectsTable = createAsyncThunk(
  "masterDb/getFtaDefectsTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getFtaDefectsTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

// Rover

export const getRoverDefectsTable = createAsyncThunk(
  "masterDb/getRoverDefectsTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getRoverDefectsTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

/* ================= USERS ================= */

export const getUsersTable = createAsyncThunk(
  "masterDb/getUsersTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getUsersTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

/* ================= MAINTENANCE ================= */

export const getBottomSlabReplacementTable = createAsyncThunk(
  "masterDb/getBottomSlabReplacementTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getBottomSlabReplacementTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

export const getBurnerCastingTable = createAsyncThunk(
  "masterDb/getBurnerCastingTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getBurnerCastingTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

export const getCastIronRingReplacementTable = createAsyncThunk(
  "masterDb/getCastIronRingReplacementTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getCastIronRingReplacementTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

export const getCorbelUPlateCastingTable = createAsyncThunk(
  "masterDb/getCorbelUPlateCastingTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getCorbelUPlateCastingTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

export const getErCleaningTable = createAsyncThunk(
  "masterDb/getErCleaningTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getErCleaningTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

export const getFoldingDamperRepairTable = createAsyncThunk(
  "masterDb/getFoldingDamperRepairTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getFoldingDamperRepairTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

export const getHeadwallCastingTable = createAsyncThunk(
  "masterDb/getHeadwallCastingTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getHeadwallCastingTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

export const getPeepHoleCoverReplacementTable = createAsyncThunk(
  "masterDb/getPeepHoleCoverReplacementTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getPeepHoleCoverReplacementTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

export const getSectionMaintenanceTable = createAsyncThunk(
  "masterDb/getSectionMaintenanceTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getSectionMaintenanceTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

export const getStandSheetTable = createAsyncThunk(
  "masterDb/getStandSheetTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getStandSheetTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

export const getTopBlockReplacementTable = createAsyncThunk(
  "masterDb/getTopBlockReplacementTable",
  async (filters, { rejectWithValue }) => {
    try {
      return await getTopBlockReplacementTableService(filters);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

// Anode details

export const getAnodeDetailsTable = createAsyncThunk(
  "masterDb/getAnodeDetailsTable",
  async (filters, { rejectWithValue }) => {
    try {
      const anodeDetailsData = await getAnodeDetailsTableService(filters);

      return anodeDetailsData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

//Anode packet details

export const getAnodePacketDetailsTable = createAsyncThunk(
  "masterDb/getAnodePacketDetailsTable",
  async (filters, { rejectWithValue }) => {
    try {
      const anodePacketData = await getAnodePacketDetailsTableService(filters);

      return anodePacketData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

// Health Report
// condition
export const getHealthConditionTable = createAsyncThunk(
  "masterDb/getHealthConditionTable",
  async (filters, { rejectWithValue }) => {
    try {
      const anodePacketData = await getHealthConditionTableService(filters);

      return anodePacketData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

// datewise
export const getHealthDatewiseTable = createAsyncThunk(
  "masterDb/getHealthDatewiseTable",
  async (filters, { rejectWithValue }) => {
    try {
      const anodePacketData = await getHealthDatewiseTableService(filters);

      return anodePacketData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

// score

export const getHealthScoreTable = createAsyncThunk(
  "masterDb/getHealthScoreTable",
  async (filters, { rejectWithValue }) => {
    try {
      const anodePacketData = await getHealthScoreTableService(filters);

      return anodePacketData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

//fluewall replacement history

export const getFluewallReplacementHistoryTable = createAsyncThunk(
  "masterDb/getFluewallReplacementHistoryTable",
  async (filters, { rejectWithValue }) => {
    try {
      const fluewallReplacementHistory =
        await getFluewallReplacementHistoryTableService(filters);

      return fluewallReplacementHistory;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message,
      );
    }
  },
);

/* ================= SLICE ================= */

const masterDbSlice = createSlice({
  name: "masterDb",

  initialState: {
    loading: false,
    error: null,

    mpr: [],
    dpr: [],
    ftaDefects: [],
    roverDefects: [],
    users: [],

    bottomSlab: [],
    burnerCasting: [],
    castIronRing: [],
    corbelUPlate: [],
    erCleaning: [],
    foldingDamper: [],
    headwallCasting: [],
    peepHoleCover: [],
    sectionMaintenance: [],
    standSheet: [],
    topBlock: [],

    AnodePacket: [],
    AnodeDetails: [],

    HealthCondition: [],
    HealthDatewise: [],
    HealthScore: [],

    fluewallReplacementHistory: [],
  },

  reducers: {
    resetMasterDbState: (state) => {
      state.loading = false;
      state.error = null;

      state.mpr = [];
      state.dpr = [];
      state.ftaDefects = [];
      state.roverDefects = [];
      state.users = [];

      state.bottomSlab = [];
      state.burnerCasting = [];
      state.castIronRing = [];
      state.corbelUPlate = [];
      state.erCleaning = [];
      state.foldingDamper = [];
      state.headwallCasting = [];
      state.peepHoleCover = [];
      state.sectionMaintenance = [];
      state.standSheet = [];
      state.topBlock = [];

      state.AnodeDetails = [];
      state.AnodePacket = [];

      state.HealthCondition = [];
      state.HealthDatewise = [];
      state.HealthScore = [];

      state.fluewallReplacementHistory = [];
    },
  },

  extraReducers: (builder) => {
    builder

      /* ===== REPORTS ===== */

      .addCase(getMprTable.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(getMprTable.fulfilled, (s, a) => {
        s.loading = false;

        s.mpr = Array.isArray(a.payload) ? a.payload : [];
      })
      .addCase(getMprTable.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })

      .addCase(getDprTable.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(getDprTable.fulfilled, (s, a) => {
        s.loading = false;

        s.dpr = Array.isArray(a.payload) ? a.payload : [];
      })
      .addCase(getDprTable.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })

      /* ===== DEFECTS ===== */

      .addCase(getFtaDefectsTable.fulfilled, (s, a) => {
        s.loading = false;

        s.ftaDefects = Array.isArray(a.payload) ? a.payload : [];
      })

      .addCase(getRoverDefectsTable.fulfilled, (s, a) => {
        s.loading = false;

        s.roverDefects = Array.isArray(a.payload) ? a.payload : [];
      })

      /* ===== USERS ===== */

      .addCase(getUsersTable.fulfilled, (s, a) => {
        s.loading = false;

        s.users = Array.isArray(a.payload) ? a.payload : [];
      })

      /* ===== MAINTENANCE ===== */

      .addCase(getBottomSlabReplacementTable.fulfilled, (state, action) => {
        state.loading = false;

        // assign state
        state.bottomSlab = Array.isArray(action.payload) ? action.payload : [];
      })

      .addCase(getBurnerCastingTable.fulfilled, (state, action) => {
        state.loading = false;

        //  assign state
        state.burnerCasting = Array.isArray(action.payload)
          ? action.payload
          : [];
      })

      .addCase(getCastIronRingReplacementTable.fulfilled, (state, action) => {
        state.loading = false;

        //  assign state
        state.castIronRing = Array.isArray(action.payload)
          ? action.payload
          : [];
      })

      ////3

      .addCase(getCorbelUPlateCastingTable.fulfilled, (state, action) => {
        state.loading = false;

        //  assign state
        state.corbelUPlate = Array.isArray(action.payload)
          ? action.payload
          : [];
      })

      .addCase(getErCleaningTable.fulfilled, (state, action) => {
        state.loading = false;

        //  assign state
        state.erCleaning = Array.isArray(action.payload) ? action.payload : [];
      })

      .addCase(getFoldingDamperRepairTable.fulfilled, (state, action) => {
        state.loading = false;

        //  assign state
        state.foldingDamper = Array.isArray(action.payload)
          ? action.payload
          : [];
      })

      ///////

      .addCase(getHeadwallCastingTable.fulfilled, (state, action) => {
        state.loading = false;

        //  assign state
        state.headwallCasting = Array.isArray(action.payload)
          ? action.payload
          : [];
      })

      .addCase(getPeepHoleCoverReplacementTable.fulfilled, (state, action) => {
        state.loading = false;

        //  assign state
        state.peepHoleCover = Array.isArray(action.payload)
          ? action.payload
          : [];
      })

      .addCase(getSectionMaintenanceTable.fulfilled, (state, action) => {
        state.loading = false;

        //  assign state
        state.sectionMaintenance = Array.isArray(action.payload)
          ? action.payload
          : [];
      })

      .addCase(getStandSheetTable.fulfilled, (state, action) => {
        state.loading = false;

        //  assign state
        state.standSheet = Array.isArray(action.payload) ? action.payload : [];
      })

      .addCase(getTopBlockReplacementTable.fulfilled, (state, action) => {
        state.loading = false;

        //  assign state
        state.topBlock = Array.isArray(action.payload) ? action.payload : [];
      })

      // anode details

      .addCase(getAnodeDetailsTable.fulfilled, (s, a) => {
        s.loading = false;

        s.AnodeDetails = Array.isArray(a.payload) ? a.payload : [];
      })

      // anode packet details

      .addCase(getAnodePacketDetailsTable.fulfilled, (s, a) => {
        s.loading = false;

        s.AnodePacket = Array.isArray(a.payload) ? a.payload : [];
      })

      // health condition

      .addCase(getHealthConditionTable.fulfilled, (s, a) => {
        s.loading = false;

        s.HealthCondition = Array.isArray(a.payload) ? a.payload : [];
      })

      // health datewise
      .addCase(getHealthDatewiseTable.fulfilled, (s, a) => {
        s.loading = false;

        s.HealthDatewise = Array.isArray(a.payload) ? a.payload : [];
      })

      // health score
      .addCase(getHealthScoreTable.fulfilled, (s, a) => {
        s.loading = false;

        s.HealthScore = Array.isArray(a.payload) ? a.payload : [];
      })

      // fluewall replacement history

      .addCase(getFluewallReplacementHistoryTable.fulfilled, (s, a) => {
        s.loading = false;

        s.fluewallReplacementHistory = Array.isArray(a.payload)
          ? a.payload
          : [];
      });
  },
});

// EXPORT ACTIONS
export const { resetMasterDbState } = masterDbSlice.actions;

// EXPORT REDUCER
export default masterDbSlice.reducer;
