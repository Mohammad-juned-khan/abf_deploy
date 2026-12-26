import axiosInstance from "../../api/axiosInstance";
import { MASTER_DB } from "../../api/endpoints";

/* ================= REPORTS ================= */

export const getMprTableService = async ({
  month,
  year,
  start_date,
  end_date,
}) => {
  const response = await axiosInstance.get(MASTER_DB.GET_MPR_TABLE, {
    params: {
      ...(month && year ? { month, year } : {}),
      ...(start_date && end_date ? { start_date, end_date } : {}),
    },
  });


  return response.data;
};

export const getDprTableService = async ({
  month,
  year,
  start_date,
  end_date,
}) => {
  const response = await axiosInstance.get(MASTER_DB.GET_DPR_TABLE, {
    params: {
      ...(month && year ? { month, year } : {}),
      ...(start_date && end_date ? { start_date, end_date } : {}),
    },
  });

  return response.data;
};

/* ================= DEFECTS ================= */

export const getFtaDefectsTableService = async ({
  month,
  year,
  start_date,
  end_date,
}) => {
  const response = await axiosInstance.get(MASTER_DB.GET_FTA_DEFECTS_TABLE, {
    params: {
      ...(month && year ? { month, year } : {}),
      ...(start_date && end_date ? { start_date, end_date } : {}),
    },
  });

  return response.data;
};

export const getRoverDefectsTableService = async ({
  month,
  year,
  start_date,
  end_date,
}) => {
  const response = await axiosInstance.get(MASTER_DB.GET_ROVER_DEFECTS_TABLE, {
    params: {
      ...(month && year ? { month, year } : {}),
      ...(start_date && end_date ? { start_date, end_date } : {}),
    },
  });

  //console.log("master rover defect table", response);
  return response.data;
};

/* ================= USERS ================= */

export const getUsersTableService = async ({
  month,
  year,
  start_date,
  end_date,
}) => {
  const response = await axiosInstance.get(MASTER_DB.GET_USERS_TABLE, {
    params: {
      ...(month && year ? { month, year } : {}),
      ...(start_date && end_date ? { start_date, end_date } : {}),
    },
  });

  //console.log("master user table", response);
  return response.data;
};

/* ================= MAINTENANCE / REPLACEMENT ================= */

const buildParams = ({ month, year, start_date, end_date }) => ({
  ...(month && year ? { month, year } : {}),
  ...(start_date && end_date ? { start_date, end_date } : {}),
});

export const getBottomSlabReplacementTableService = async (filters) => {
  const response = await axiosInstance.get(
    MASTER_DB.GET_BOTTOM_SLAB_REPLACEMENT_TABLE,
    { params: buildParams(filters) },
  );

  //console.log('master db for bottom slab ----', response);
  return response.data;
};

export const getBurnerCastingTableService = async (filters) => {
  const response = await axiosInstance.get(MASTER_DB.GET_BURNER_CASTING_TABLE, {
    params: buildParams(filters),
  });
  // console.log('master db for Burner casting ----', response);
  return response.data;
};

export const getCastIronRingReplacementTableService = async (filters) => {
  const response = await axiosInstance.get(
    MASTER_DB.GET_CAST_IRON_RING_REPLACEMENT_TABLE,
    { params: buildParams(filters) },
  );
  //console.log('master db for cast iron ----', response);
  return response.data;
};

export const getCorbelUPlateCastingTableService = async (filters) => {
  const response = await axiosInstance.get(
    MASTER_DB.GET_CORBEL_U_PLATE_CASTING_TABLE,
    { params: buildParams(filters) },
  );
  //console.log('master db for corbel plate ----', response);
  return response.data;
};

export const getErCleaningTableService = async (filters) => {
  const response = await axiosInstance.get(MASTER_DB.GET_ER_CLEANING_TABLE, {
    params: buildParams(filters),
  });
  // console.log('master db for er cleaning ----', response);
  return response.data;
};

export const getFoldingDamperRepairTableService = async (filters) => {
  const response = await axiosInstance.get(
    MASTER_DB.GET_FOLDING_DAMPER_REPAIR_TABLE,
    { params: buildParams(filters) },
  );
  //console.log('master db for folding damper ----', response);
  return response.data;
};

export const getHeadwallCastingTableService = async (filters) => {
  const response = await axiosInstance.get(
    MASTER_DB.GET_HEADWALL_CASTING_TABLE,
    { params: buildParams(filters) },
  );
  //console.log('master db for headwal casting ----', response);
  return response.data;
};

export const getPeepHoleCoverReplacementTableService = async (filters) => {
  const response = await axiosInstance.get(
    MASTER_DB.GET_PEEP_HOLE_COVER_REPLACEMENT_TABLE,
    { params: buildParams(filters) },
  );
  //console.log('master db for peephole ----', response);
  return response.data;
};

export const getSectionMaintenanceTableService = async (filters) => {
  const response = await axiosInstance.get(
    MASTER_DB.GET_SECTION_MAINTENANCE_TABLE,
    { params: buildParams(filters) },
  );
  //console.log('master db for section maintenance ----', response);
  return response.data;
};

export const getStandSheetTableService = async (filters) => {
  const response = await axiosInstance.get(MASTER_DB.GET_STAND_SHEET_TABLE, {
    params: buildParams(filters),
  });
  //console.log('master db for stand sheet ----', response);
  return response.data;
};

export const getTopBlockReplacementTableService = async (filters) => {
  const response = await axiosInstance.get(
    MASTER_DB.GET_TOP_BLOCK_REPLACEMENT_TABLE,
    { params: buildParams(filters) },
  );
  //console.log('master db for top block ----', response);
  return response.data;
};

// Anode details Tabel
export const getAnodeDetailsTableService = async (filters) => {
  const response = await axiosInstance.get(MASTER_DB.GET_ANODE_DETAILS_TABLE, {
    params: buildParams(filters),
  });

  //console.log("Anode details table", response);
  return response.data;
};

// Anode packet details table
export const getAnodePacketDetailsTableService = async (filters) => {
  const response = await axiosInstance.get(
    MASTER_DB.GET_ANODE_PACKET_DETAILS_TABEL,
    { params: buildParams(filters) },
  );

  //console.log("Anode packet details table", response);
  return response.data;
};


// HEALTH REPORT 

export const getHealthConditionTableService = async (filters) => {
  const response = await axiosInstance.get(
    MASTER_DB.GET_HEALTH_REPORT_HEALTH_CONDITION,
    { params: buildParams(filters) },
  );

  //console.log("Get Health condition details table", response);
  return response.data;
};


export const getHealthDatewiseTableService = async (filters) => {
  const response = await axiosInstance.get(
    MASTER_DB.GET_HEALTH_REPOR_HEALTH_DATEWISE,
    { params: buildParams(filters) },
  );

  //console.log("Get Health Datewise details table", response);
  return response.data;
};


export const getHealthScoreTableService = async (filters) => {
  const response = await axiosInstance.get(
    MASTER_DB.GET_HEALTH_REPOR_HEALTH_SCORES,
    { params: buildParams(filters) },
  );

  //console.log("Get Health score details table", response);
  return response.data;
};


export const getFluewallReplacementHistoryTableService = async (filters) => {
  const response = await axiosInstance.get(
    MASTER_DB.GET_FLUEWALL_REPLACEMET_HISTORY,
    { params: buildParams(filters) },
  );

 // console.log("Get Fluewall history table", response);
  return response.data;
};

