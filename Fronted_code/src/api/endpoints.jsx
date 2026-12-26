// const BASE_URL = import.meta.env.VITE_BASE_URL;

// // AUTH ENDPOINTS
// export const AUTH_ENDPOINTS = {
//   LOGIN: `${BASE_URL}/api/auth/login`,
//   CHANGE_PASSWORD: `${BASE_URL}/api/auth/change-password`,
//   // Forgot Password Page → Send OTP
//   FORGOT_PASSWORD: `${BASE_URL}/api/auth/forgot-password-otp`,
//   RESET_PASSWORD: `${BASE_URL}/api/auth/reset-password-otp`,
//   VERIFY_RESET_OTP: `${BASE_URL}/api/auth/verify-reset-otp`,
// };

// // USERS ENDPOINTS
// export const USER_ENDPOINTS = {
//   INVITE: `${BASE_URL}/api/users/invite`,

//   VALIDATE_INVITATION: (token) =>
//     `${BASE_URL}/api/users/validate-invitation/${token}`,

//   VERIFY_OTP_REGISTER: `${BASE_URL}/api/users/verify-otp`,

//   REGISTER: `${BASE_URL}/api/users/register`,

//   PROFILE: `${BASE_URL}/api/users/profile`,

//   MANAGEMENT: (page = 1, limit = 50) =>
//     `${BASE_URL}/api/users/management?page=${page}&limit=${limit}`,

//   DEACTIVATE: (userId) => `${BASE_URL}/api/users/${userId}`,
//   DELETE: `${BASE_URL}/deleteuser`,
//   UPDATE_LOGIN: `${BASE_URL}/updatelogin`,

//   UPDATE: `${BASE_URL}/api/users/update_user`,

//   // USERMANGMENT-> EXPORT
//   EXPORT: `${BASE_URL}/api/users/export`,

//   // USERMANAGMENT KPIT APIS
//   KPIT_TOTAL_USER: `${BASE_URL}/api/kpi/total-users`,
//   KPIT_ACTIVE_USER: `${BASE_URL}/api/kpi/active-users`,
//   kPIT_PENDING_INVITATIONS: `${BASE_URL}/api/kpi/pending-invitations`,
// };
// // ROLES ENDPOINTS
// export const ROLE_ENDPOINTS = {
//   ALL: `${BASE_URL}/api/roles`,
//   CREATE: `${BASE_URL}/createRole`,
//   UPDATE: `${BASE_URL}/updateRole`,
//   DELETE: `${BASE_URL}/deleteRole`,
// };
// // DESIGNATION ENDPOINTS
// export const DESIGNATION_ENDPOINTS = {
//   ALL: `${BASE_URL}/api/designations`,
//   CREATE: `${BASE_URL}/createDesignation`,
//   UPDATE: `${BASE_URL}/updateDesignation`,
//   DELETE: `${BASE_URL}/deleteDesignation`,
// };

// // PERMISSIONS  ENDPOINTS
// export const PERMISSION_ENDPOINTS = {
//   GET_ALL: `${BASE_URL}/api/permissions/all-unique`,
//   GET_USER: (userId) => `${BASE_URL}/api/permissions/user/${userId}`,
//   GET_ROLE: (roleId) => `${BASE_URL}/api/permissions/role/${roleId}`,
//   UPDATE_ROLE: (roleId) => `${BASE_URL}/api/permissions/role/${roleId}`,
//   CHECK: `${BASE_URL}/api/permissions/check`,
//   GET_MY: `${BASE_URL}/api/permissions/my`,
// };

// // INVITATIONS  ENDPOINTS
// export const INVITATION_ENDPOINTS = {
//   PENDING: `${BASE_URL}/api/invitations/pending`,
//   CANCEL: (invitation_id) => `${BASE_URL}/api/invitations/${invitation_id}`,
// };

// // CHARTS  ENDPOINTS
// export const CHARTS_ENDPOINTS = {
//   GET_DETECTIONSOURCE: `${BASE_URL}/api/detection_source`,
//   GET_MAINTENANCESTATUS: `${BASE_URL}/api/maintenance_status`,
//   GET_LOCATIONTYPE: `${BASE_URL}/api/location_type`,
// };

// //ROVER DATA  ENDPOINTS
// export const ROVER_DATA = {
//   //GET_ROVERDATA: `${BASE_URL}/api/rover_data`,
//   GET_ROVERDATA: `${BASE_URL}/api/get_rover_data`,
//   CREATE_ROVER_MAINTENANCE_INSTANT: (defect_id) =>
//     `${BASE_URL}/api/rover/${defect_id}/maintenance/instant`,
//   CREATE_ROVER_MAINTENANCE_SCHEDULE: (defect_id) =>
//     `${BASE_URL}/api/rover/${defect_id}/maintenance/schedule`,

//   CREATE_ROVER_MAINTENANCE_RESOLVED: (defect_id) =>
//     `${BASE_URL}/api/rover/${defect_id}/maintenance/resolve`,
// };

// export const ROVER_INITIALIZE = {
//   GET_ROVER_INITIALIZE_DATA: `${BASE_URL}/api/rover/initiations`,
//   CREATE_ROVER_INITIATE: `${BASE_URL}/api/rover/initiate`,
//   CLOSE_ROVER_INITIATE: (initiation_id) =>
//     `${BASE_URL}/api/rover/close/${initiation_id}`,

//   EDIT_ROVER_INITIATE: (initiation_id) =>
//     `${BASE_URL}/api/rover/initiation/${initiation_id}`,
// };
// // ANODE PACKET  ENDPOINTS
// export const ANODEPACKET_DATA = {
//   GET_ANODEDATA: `${BASE_URL}/api/get-anode-packet-details`,

//   // get anode details
//   GET_ANODE_DETAILS: `${BASE_URL}/api/get-anode-details`,

//   UPDATE_ANODE_DETAILS: `${BASE_URL}/api/update-anode-details`,
//   UPDATE_ANODE_PACKET_DETAILS: `${BASE_URL}/api/update-anode-packet-details`,
// };

// // HEALTH REPORT  ENDPOINTS
// export const MANUAL_DATA_ENTRY = {
//   // get SECTION
//   GET_SECTION: `${BASE_URL}/api/section-master`,
//   // get SHIFT
//   GET_SHIFT: `${BASE_URL}/api/shift-master`,

//   //ADD NEW ACTIVIT
//   CREATE_MANUAL_SECTION_MAINTENANCE: `${BASE_URL}/api/section-maintenance`,

//   // get all data and insert into table
//   // section maintenance
//   GET_SECTION_MAINTENANCE_DATA: `${BASE_URL}/api/get-section-maintenance`,
//   UPDATE_SECTION_MAINTENANCE: `${BASE_URL}/api/section-maintenance`,
//   DELETE_SECTION_MAINTENANCE: `${BASE_URL}/api/section-maintenance/delete-by-date-shift`,

//   // ER Cleaning APIs

//   GET_ER_CLEANING: `${BASE_URL}/api/get-er-cleaning`,
//   CREATE_ER_CLEANING: `${BASE_URL}/api/er-cleaning`,
//   UPDATE_ER_CLEANING: `${BASE_URL}/api/er-cleaning`,
//   DELETE_ER_CLEANING: `${BASE_URL}/api/er-cleaning/delete-by-date-shift`,

//   //Top Block Replacement
//   GET_TOP_BLOCK: `${BASE_URL}/api/get-top-block`,
//   CREATE_TOP_BLOCK: `${BASE_URL}/api/create-top-block`,
//   UPDATE_TOP_BLOCK: `${BASE_URL}/api/top-block`,
//   DELETE_TOP_BLOCK: `${BASE_URL}/api/top-block/delete-by-date-shift`,

//   // Bottom Slab Replacement APIs
//   GET_BOTTOM_SLAB: `${BASE_URL}/api/get-bottom-slab`,
//   CREATE_BOTTOM_SLAB: `${BASE_URL}/api/create-bottom-slab`,
//   UPDATE_BOTTOM_SLAB: `${BASE_URL}/api/bottom-slab`,
//   DELETE_BOTTOM_SLAB: `${BASE_URL}/api/bottom-slab/delete-by-date-shift`,

//   // Corbel U-Plate Casting APIs

//   GET_CORBEL_UPLATE: `${BASE_URL}/api/get-corbel-u-plate`,
//   CREATE_CORBEL_UPLATE: `${BASE_URL}/api/create-corbel-u-plate`,
//   UPDATE_CORBEL_UPLATE: `${BASE_URL}/api/corbel-u-plate`,
//   DELETE_CORBEL_UPLATE: `${BASE_URL}/api/corbel-u-plate/delete-by-date-shift`,

//   // Cast Iron Ring Replacement APIs

//   GET_CASTIRON_RING: `${BASE_URL}/api/get-cast-iron-ring`,
//   CREATE_CASTIRON_RING: `${BASE_URL}/api/create-cast-iron-ring`,
//   UPDATE_CASTIRON_RING: `${BASE_URL}/api/cast-iron-ring`,
//   DELETE_CASTIRON_RING: `${BASE_URL}/api/cast-iron-ring/delete-by-date-shift`,

//   //Peep Hole Cover Replacement APIs

//   GET_PEEP_HOLE: `${BASE_URL}/api/get-peep-hole-cover`,
//   CREATE_PEEP_HOLE: `${BASE_URL}/api/create-peep-hole-cover`,
//   UPDATE_PEEP_HOLE: `${BASE_URL}/api/peep-hole-cover`,
//   DELETE_PEEP_HOLE: `${BASE_URL}/api/peep-hole-cover/delete-by-date-shift`,

//   //Stand Sheet APIs

//   GET_STAND_SHEET: `${BASE_URL}/get-stand-sheet`,
//   CREATE_STAND_SHEET: `${BASE_URL}/create-stand-sheet`,
//   UPDATE_STAND_SHEET: `${BASE_URL}/stand-sheet`,
//   DELETE_STAND_SHEET: `${BASE_URL}/stand-sheet`,

//   // Burner Casting APIs

//   GET_BURNER_CAST: `${BASE_URL}/api/get-burner-casting`,
//   CREATE_BURNER_CAST: `${BASE_URL}/api/burner-casting`,
//   UPDATE_BURNER_CAST: `${BASE_URL}/api/burner-casting`,
//   DELETE_BURNER_CAST: `${BASE_URL}/api/burner-casting/delete-by-date-shift`,

//   // Folding Damper Repair APIs

//   GET_FOLDING_DAMPER: `${BASE_URL}/api/get-folding-damper-repair`,
//   CREATE_FOLDER_DAMPER: `${BASE_URL}/api/folding-damper-repair`,
//   UPDATE_FOLDER_DAMPER: `${BASE_URL}/api/folding-damper-repair`,
//   DELETE_FOLDER_DAMPER: `${BASE_URL}/api/folding-damper-repair/delete-by-date-shift`,

//   //Headwall Casting APIs

//   GET_HEADWALL_CAST: `${BASE_URL}/api/get-headwall-casting`,
//   CREATE_HEADWALL_CAST: `${BASE_URL}/api/create-headwall-casting`,
//   UPDATE_HEADWALL_CAST: `${BASE_URL}/api/headwall-casting`,
//   DELETE_HEADWALL_CAST: `${BASE_URL}/api/headwall-casting/delete-by-date-shift`,
//   GET_HEADWALL_NO: `${BASE_URL}/api/headwall-master`,

//   // Fluewall Replacement Api
//   GET_FLUEWALL_REPLACEMET: `${BASE_URL}/api/fluewall-replacement-history`,
//   CREATE_FLUEWALL_REPLACEMENT: `${BASE_URL}/api/fluewall-replacement-history`,
//   UPDATE_FLUEWALL_REPLACEMENT: (record_id) =>
//     `${BASE_URL}/api/fluewall-replacement-history/${record_id}`,
//   DELETE_FLUEWALL_REPLACEMENT: `${BASE_URL}/api/fluewall-replacement-history/delete-by-section-generation`,

//   // section maintenance endpoints

//   GET_SECTION_MAINTENANCE_REPORT:`${BASE_URL}/api/section-maintenance/upcoming`,

  

//   // Dpr

//   GET_DPR_REPORT: `${BASE_URL}/api/get-dpr-report`,
//   GET_GENERATE_REPORT: `${BASE_URL}/api/generate-report`,

//   // Mpr
//   GET_MPR_REPORT: `${BASE_URL}/api/get-mpr-report`,
//   GET_GENERATE_MPR_REPORT: `${BASE_URL}/api/generate-mpr`,
// };




// // export const Schedule-Tracker
// export const SCHEDULE_TRACKER = {
//   GET_SCHEDULE_TRACKER: `${BASE_URL}/api/schedule/full`,

//   // GET SHEDULE TRACKER
//   EXPORT_FOR_SCHEDULE_TRACKER: `${BASE_URL}/api/scheduler/export`,

//   CREATE_SCHEDULER_RESCHEDULE: `${BASE_URL}/api/scheduler/stage/reschedule`,

//   CREATE_SCHEDULER_ACTIVITY: `${BASE_URL}/api/stage/activity`,

//   CREATE_APPLY_BTN: `${BASE_URL}/api/scheduler/apply`,
// };

// export const DASHBOARD_SHIFT_INFO = {
//   DASHBOARD_GET_SHIFT_INFO: `${BASE_URL}/api/dashboard_shift`,
// };

// export const FTA_DATA = {
//   CREATE_FTA_MAINTENANCE_INSTANT: (defect_id) =>
//     `${BASE_URL}/api/fta/${defect_id}/maintenance/instant`,
//   CREATE_FTA_MAINTENANCE_SCHEDULE: (defect_id) =>
//     `${BASE_URL}/api/fta/${defect_id}/maintenance/schedule`,
//   GET_FTA: `${BASE_URL}/api/fta`,

//   GET_DATE_MAINTENANCE_SCHEDULE: (section_no) =>
//     `${BASE_URL}/api/maintenance/schedule/section/${section_no}`,

//   CREATE_FTA_MAINTENANCE_RESOLVED: (defect_id) =>
//     `${BASE_URL}/api/fta/${defect_id}/maintenance/resolve`,
// };

// export const MASTER_DB = {
//   // Reports
//   GET_MPR_TABLE: `${BASE_URL}/api/reports/mpr-table`,
//   GET_DPR_TABLE: `${BASE_URL}/api/reports/dpr-table`,

//   // Health Report
//   GET_HEALTH_REPORT_HEALTH_CONDITION: `${BASE_URL}/api/fluewall-health-conditions`,
//   GET_HEALTH_REPOR_HEALTH_DATEWISE: `${BASE_URL}/api/fluewall-health-datewise`,
//   GET_HEALTH_REPOR_HEALTH_SCORES: `${BASE_URL}/api/fluewall-health-scores`,

//   // Defects
//   GET_FTA_DEFECTS_TABLE: `${BASE_URL}/api/fta-defects-table`,
//   GET_ROVER_DEFECTS_TABLE: `${BASE_URL}/api/rover-defects-table`,

//   // Users
//   GET_USERS_TABLE: `${BASE_URL}/api/users_table`,

//   // Maintenance / Replacement Tables
//   GET_BOTTOM_SLAB_REPLACEMENT_TABLE: `${BASE_URL}/api/bottom-slab-replacement-table`,
//   GET_BURNER_CASTING_TABLE: `${BASE_URL}/api/burner-casting-table`,
//   GET_CAST_IRON_RING_REPLACEMENT_TABLE: `${BASE_URL}/api/cast-iron-ring-replacement-table`,
//   GET_CORBEL_U_PLATE_CASTING_TABLE: `${BASE_URL}/api/corbel-u-plate-casting-table`,
//   GET_ER_CLEANING_TABLE: `${BASE_URL}/api/er-cleaning-table`,
//   GET_FOLDING_DAMPER_REPAIR_TABLE: `${BASE_URL}/api/folding-damper-repair-table`,
//   GET_HEADWALL_CASTING_TABLE: `${BASE_URL}/api/headwall-casting-table`,
//   GET_PEEP_HOLE_COVER_REPLACEMENT_TABLE: `${BASE_URL}/api/peep-hole-cover-replacement-table`,
//   GET_SECTION_MAINTENANCE_TABLE: `${BASE_URL}/api/section-maintenance-table`,
//   GET_STAND_SHEET_TABLE: `${BASE_URL}/api/stand-sheet-table`,
//   GET_TOP_BLOCK_REPLACEMENT_TABLE: `${BASE_URL}/api/top-block-replacement-table`,

//   // Anode Details Tabel
//   GET_ANODE_DETAILS_TABLE: `${BASE_URL}/api/get-anode-details-table`,

//   // Anode packet details

//   GET_ANODE_PACKET_DETAILS_TABEL: `${BASE_URL}/api/get-anode-packet-details-table`,

//   //fluewall replacement history
//   GET_FLUEWALL_REPLACEMET_HISTORY:`${BASE_URL}/api/fluewall-replacement-history-table`
// };


// export const HEALTHCORE = {
//   GET_HEALTH_SECTION_TABEL_DATA: (section, year) =>
//     `${BASE_URL}/api/report/json/${section}?year=${year}`,

//   CREATE_HEALTH_REMARKS: `${BASE_URL}/api/report/remarks`,

//   GET_HEALTH_CORE_MONTHLY_SUMMARY: `${BASE_URL}/api/report/yearly-summary`,

//   // GET_HEATMAP_DATA: (year) => `${BASE_URL}/api/report/summary?year=${year}`,

//   // GET_HEALTH_GRAPH: (year) =>
//   //   `${BASE_URL}/api/report/condition-stats?year=${year}`,

//   GET_HEATMAP_DATA: `${BASE_URL}/api/report/summary`,

//   GET_HEALTH_GRAPH: `${BASE_URL}/api/report/condition-stats`,
//   GET_LEGEND:`${BASE_URL}/api/report/score-legend`
// };


// export const EXPORT_HEALTH ={
//     GET_EXPORT_HEALTH_DATA:(section)=>`${BASE_URL}/api/report/excel/${section}`
// }


const BASE_URL = import.meta.env.VITE_BASE_URL;

// AUTH ENDPOINTS
export const AUTH_ENDPOINTS = {
  LOGIN: `${BASE_URL}/api/auth/login`,
  CHANGE_PASSWORD: `${BASE_URL}/api/auth/change-password`,
  FORGOT_PASSWORD: `${BASE_URL}/api/auth/forgot-password-otp`,
  RESET_PASSWORD: `${BASE_URL}/api/auth/reset-password-otp`,
  VERIFY_RESET_OTP: `${BASE_URL}/api/auth/verify-reset-otp`,
};

// USERS ENDPOINTS
export const USER_ENDPOINTS = {
  INVITE: `${BASE_URL}/api/users/invite`,

  VALIDATE_INVITATION: (token) =>
    `${BASE_URL}/api/users/validate-invitation/${token}`,

  VERIFY_OTP_REGISTER: `${BASE_URL}/api/users/verify-otp`,

  REGISTER: `${BASE_URL}/api/users/register`,

  PROFILE: `${BASE_URL}/api/users/profile`,

  MANAGEMENT: (page = 1, limit = 50) =>
    `${BASE_URL}/api/users/management?page=${page}&limit=${limit}`,

  DEACTIVATE: (userId) => `${BASE_URL}/api/users/delete_user/${userId}`,

  UPDATE: `${BASE_URL}/api/users/update_user`,

  // USER MANAGEMENT → EXPORT
  EXPORT: `${BASE_URL}/api/users/export`,

  // USER MANAGEMENT KPI APIS
  KPIT_TOTAL_USER: `${BASE_URL}/api/users/kpi/total-users`,
  KPIT_ACTIVE_USER: `${BASE_URL}/api/users/kpi/active-users`,
  kPIT_PENDING_INVITATIONS: `${BASE_URL}/api/users/kpi/pending-invitations`,
};

// ROLES ENDPOINTS
export const ROLE_ENDPOINTS = {
  ALL: `${BASE_URL}/api/roles`,
  // CREATE: `${BASE_URL}/api/createRole`,
  // UPDATE: `${BASE_URL}/api/updateRole`,
  // DELETE: `${BASE_URL}/api/deleteRole`,
};

// DESIGNATION ENDPOINTS
export const DESIGNATION_ENDPOINTS = {
  ALL: `${BASE_URL}/api/designations`,
  CREATE: `${BASE_URL}/api/createDesignation`,
  UPDATE: `${BASE_URL}/api/updateDesignation`,
  DELETE: `${BASE_URL}/api/deleteDesignation`,
};

// PERMISSIONS ENDPOINTS
export const PERMISSION_ENDPOINTS = {
  GET_ALL: `${BASE_URL}/api/permissions/all-unique`,
  GET_USER: (userId) => `${BASE_URL}/api/permissions/user/${userId}`,
  // GET_ROLE: (roleId) => `${BASE_URL}/api/permissions/role/${roleId}`,
  // UPDATE_ROLE: (roleId) => `${BASE_URL}/api/permissions/role/${roleId}`,
  CHECK: `${BASE_URL}/api/permissions/check`,
  GET_MY: `${BASE_URL}/api/permissions/my`,
};

// INVITATIONS ENDPOINTS
export const INVITATION_ENDPOINTS = {
  PENDING: `${BASE_URL}/api/users/invitations/pending`,
  CANCEL: (invitation_id) =>
    `${BASE_URL}/api/users/invitations/${invitation_id}`,
};

// CHARTS ENDPOINTS
export const CHARTS_ENDPOINTS = {
  GET_DETECTIONSOURCE: `${BASE_URL}/api/detection_source`,
  GET_MAINTENANCESTATUS: `${BASE_URL}/api/maintenance_status`,
  GET_LOCATIONTYPE: `${BASE_URL}/api/location_types`,
  
};

// ROVER DATA ENDPOINTS
export const ROVER_DATA = {
  GET_ROVERDATA: `${BASE_URL}/api/rover/get_rover_data`,

  CREATE_ROVER_MAINTENANCE_INSTANT: (defect_id) =>
    `${BASE_URL}/api/rover/${defect_id}/maintenance/instant`,
  CREATE_ROVER_MAINTENANCE_SCHEDULE: (defect_id) =>
    `${BASE_URL}/api/rover/${defect_id}/maintenance/schedule`,
  CREATE_ROVER_MAINTENANCE_RESOLVED: (defect_id) =>
    `${BASE_URL}/api/rover/${defect_id}/maintenance/resolve`,
};

export const ROVER_INITIALIZE = {
  GET_ROVER_INITIALIZE_DATA: `${BASE_URL}/api/rover/initiations`,
  CREATE_ROVER_INITIATE: `${BASE_URL}/api/rover/initiate`,
  CLOSE_ROVER_INITIATE: (initiation_id) =>
    `${BASE_URL}/api/rover/close/${initiation_id}`,
  EDIT_ROVER_INITIATE: (initiation_id) =>
    `${BASE_URL}/api/rover/initiation/${initiation_id}`,
};

// ANODE PACKET ENDPOINTS
export const ANODEPACKET_DATA = {
  GET_ANODEDATA: `${BASE_URL}/api/get-anode-packet-details`,

  GET_ANODE_DETAILS: `${BASE_URL}/api/get-anode-details`,

  UPDATE_ANODE_DETAILS: `${BASE_URL}/api/update-anode-details`,
  UPDATE_ANODE_PACKET_DETAILS: `${BASE_URL}/api/update-anode-packet-details`,
};

// MANUAL DATA ENTRY ENDPOINTS
export const MANUAL_DATA_ENTRY = {
  // Sections & Shifts
  GET_SECTION: `${BASE_URL}/api/section-master`,
  GET_SHIFT: `${BASE_URL}/api/shift-master`,

  // Section Maintenance
  CREATE_MANUAL_SECTION_MAINTENANCE: `${BASE_URL}/api/section-maintenance`,
  GET_SECTION_MAINTENANCE_DATA: `${BASE_URL}/api/get-section-maintenance`,
  UPDATE_SECTION_MAINTENANCE: `${BASE_URL}/api/section-maintenance`,
  DELETE_SECTION_MAINTENANCE: `${BASE_URL}/api/section-maintenance/delete-by-date-shift`,

  // ER Cleaning
  GET_ER_CLEANING: `${BASE_URL}/api/get-er-cleaning`,
  CREATE_ER_CLEANING: `${BASE_URL}/api/er-cleaning`,
  UPDATE_ER_CLEANING: `${BASE_URL}/api/er-cleaning`,
  DELETE_ER_CLEANING: `${BASE_URL}/api/er-cleaning/delete-by-date-shift`,

  // Top Block Replacement
  GET_TOP_BLOCK: `${BASE_URL}/api/get-top-block`,
  CREATE_TOP_BLOCK: `${BASE_URL}/api/create-top-block`,
  UPDATE_TOP_BLOCK: `${BASE_URL}/api/top-block`,
  DELETE_TOP_BLOCK: `${BASE_URL}/api/top-block/delete-by-date-shift`,

  // Bottom Slab Replacement
  GET_BOTTOM_SLAB: `${BASE_URL}/api/get-bottom-slab`,
  CREATE_BOTTOM_SLAB: `${BASE_URL}/api/create-bottom-slab`,
  UPDATE_BOTTOM_SLAB: `${BASE_URL}/api/bottom-slab`,
  DELETE_BOTTOM_SLAB: `${BASE_URL}/api/bottom-slab/delete-by-date-shift`,

  // Corbel U-Plate Casting
  GET_CORBEL_UPLATE: `${BASE_URL}/api/get-corbel-u-plate`,
  CREATE_CORBEL_UPLATE: `${BASE_URL}/api/create-corbel-u-plate`,
  UPDATE_CORBEL_UPLATE: `${BASE_URL}/api/corbel-u-plate`,
  DELETE_CORBEL_UPLATE: `${BASE_URL}/api/corbel-u-plate/delete-by-date-shift`,

  // Cast Iron Ring Replacement
  GET_CASTIRON_RING: `${BASE_URL}/api/get-cast-iron-ring`,
  CREATE_CASTIRON_RING: `${BASE_URL}/api/create-cast-iron-ring`,
  UPDATE_CASTIRON_RING: `${BASE_URL}/api/cast-iron-ring`,
  DELETE_CASTIRON_RING: `${BASE_URL}/api/cast-iron-ring/delete-by-date-shift`,

  // Peep Hole Cover Replacement
  GET_PEEP_HOLE: `${BASE_URL}/api/get-peep-hole-cover`,
  CREATE_PEEP_HOLE: `${BASE_URL}/api/create-peep-hole-cover`,
  UPDATE_PEEP_HOLE: `${BASE_URL}/api/peep-hole-cover`,
  DELETE_PEEP_HOLE: `${BASE_URL}/api/peep-hole-cover/delete-by-date-shift`,

  // Stand Sheet
  GET_STAND_SHEET: `${BASE_URL}/api/get-stand-sheet`,
  CREATE_STAND_SHEET: `${BASE_URL}/api/create-stand-sheet`,
  UPDATE_STAND_SHEET: `${BASE_URL}/api/stand-sheet`,
  DELETE_STAND_SHEET: `${BASE_URL}/api/stand-sheet`,

  // Burner Casting
  GET_BURNER_CAST: `${BASE_URL}/api/get-burner-casting`,
  CREATE_BURNER_CAST: `${BASE_URL}/api/burner-casting`,
  UPDATE_BURNER_CAST: `${BASE_URL}/api/burner-casting`,
  DELETE_BURNER_CAST: `${BASE_URL}/api/burner-casting/delete-by-date-shift`,

  // Folding Damper Repair
  GET_FOLDING_DAMPER: `${BASE_URL}/api/get-folding-damper-repair`,
  CREATE_FOLDER_DAMPER: `${BASE_URL}/api/folding-damper-repair`,
  UPDATE_FOLDER_DAMPER: `${BASE_URL}/api/folding-damper-repair`,
  DELETE_FOLDER_DAMPER: `${BASE_URL}/api/folding-damper-repair/delete-by-date-shift`,

  // Headwall Casting
  GET_HEADWALL_CAST: `${BASE_URL}/api/get-headwall-casting`,
  CREATE_HEADWALL_CAST: `${BASE_URL}/api/create-headwall-casting`,
  UPDATE_HEADWALL_CAST: `${BASE_URL}/api/headwall-casting`,
  DELETE_HEADWALL_CAST: `${BASE_URL}/api/headwall-casting/delete-by-date-shift`,
  GET_HEADWALL_NO: `${BASE_URL}/api/headwall-master`,

  // Fluewall Replacement History
  GET_FLUEWALL_REPLACEMET: `${BASE_URL}/api/fluewall-replacement-history`,
  CREATE_FLUEWALL_REPLACEMENT: `${BASE_URL}/api/fluewall-replacement-history`,
  UPDATE_FLUEWALL_REPLACEMENT: (record_id) =>
    `${BASE_URL}/api/fluewall-replacement-history/${record_id}`,
  DELETE_FLUEWALL_REPLACEMENT: `${BASE_URL}/api/fluewall-replacement-history/delete-by-section-generation`,

  // DPR
  GET_DPR_REPORT: `${BASE_URL}/api/get-dpr-report`,
  GET_GENERATE_REPORT: `${BASE_URL}/api/generate-report`,

  // MPR
  GET_MPR_REPORT: `${BASE_URL}/api/get-mpr-report`,
  GET_GENERATE_MPR_REPORT: `${BASE_URL}/api/generate-mpr`,
  GET_SECTION_MAINTENANCE_REPORT:`${BASE_URL}/api/section-maintenance/upcoming`,

};

// SCHEDULE TRACKER ENDPOINTS
export const SCHEDULE_TRACKER = {
  GET_SCHEDULE_TRACKER: `${BASE_URL}/api/scheduler/full`,

  EXPORT_FOR_SCHEDULE_TRACKER: `${BASE_URL}/api/scheduler/export`,

  CREATE_SCHEDULER_RESCHEDULE: `${BASE_URL}/api/scheduler/stage/reschedule`,

  CREATE_SCHEDULER_ACTIVITY: `${BASE_URL}/api/scheduler/stage/activity`,

  // CREATE_APPLY_BTN: `${BASE_URL}/api/scheduler/apply`,
};

export const DASHBOARD_SHIFT_INFO = {
  DASHBOARD_GET_SHIFT_INFO: `${BASE_URL}/api/dashboard_shift`,
};

export const FTA_DATA = {
  CREATE_FTA_MAINTENANCE_INSTANT: (defect_id) =>
    `${BASE_URL}/api/fta/${defect_id}/maintenance/instant`,
  CREATE_FTA_MAINTENANCE_SCHEDULE: (defect_id) =>
    `${BASE_URL}/api/fta/${defect_id}/maintenance/schedule`,
  GET_FTA: `${BASE_URL}/api/fta/get-fta-data`,

  GET_DATE_MAINTENANCE_SCHEDULE: (section_no) =>
    `${BASE_URL}/api/fta/maintenance/schedule/section/${section_no}`,

  CREATE_FTA_MAINTENANCE_RESOLVED: (defect_id) =>
    `${BASE_URL}/api/fta/${defect_id}/maintenance/resolve`,
};

export const MASTER_DB = {
  // Reports
  GET_MPR_TABLE: `${BASE_URL}/api/reports/mpr-table`,
  GET_DPR_TABLE: `${BASE_URL}/api/reports/dpr-table`,

  // Health Report
  GET_HEALTH_REPORT_HEALTH_CONDITION: `${BASE_URL}/api/fluewall-health-conditions`,
  GET_HEALTH_REPOR_HEALTH_DATEWISE: `${BASE_URL}/api/fluewall-health-datewise`,
  GET_HEALTH_REPOR_HEALTH_SCORES: `${BASE_URL}/api/fluewall-health-scores`,

  // Defects
  GET_FTA_DEFECTS_TABLE: `${BASE_URL}/api/fta-defects-table`,
  GET_ROVER_DEFECTS_TABLE: `${BASE_URL}/api/rover-defects-table`,

  // Users
  GET_USERS_TABLE: `${BASE_URL}/api/users_table`,

  // Maintenance / Replacement Tables
  GET_BOTTOM_SLAB_REPLACEMENT_TABLE: `${BASE_URL}/api/bottom-slab-replacement-table`,
  GET_BURNER_CASTING_TABLE: `${BASE_URL}/api/burner-casting-table`,
  GET_CAST_IRON_RING_REPLACEMENT_TABLE: `${BASE_URL}/api/cast-iron-ring-replacement-table`,
  GET_CORBEL_U_PLATE_CASTING_TABLE: `${BASE_URL}/api/corbel-u-plate-casting-table`,
  GET_ER_CLEANING_TABLE: `${BASE_URL}/api/er-cleaning-table`,
  GET_FOLDING_DAMPER_REPAIR_TABLE: `${BASE_URL}/api/folding-damper-repair-table`,
  GET_HEADWALL_CASTING_TABLE: `${BASE_URL}/api/headwall-casting-table`,
  GET_PEEP_HOLE_COVER_REPLACEMENT_TABLE: `${BASE_URL}/api/peep-hole-cover-replacement-table`,
  GET_SECTION_MAINTENANCE_TABLE: `${BASE_URL}/api/section-maintenance-table`,
  GET_STAND_SHEET_TABLE: `${BASE_URL}/api/stand-sheet-table`,
  GET_TOP_BLOCK_REPLACEMENT_TABLE: `${BASE_URL}/api/top-block-replacement-table`,

  // Anode Details Table
  GET_ANODE_DETAILS_TABLE: `${BASE_URL}/api/get-anode-details-table`,

  // Anode Packet Details Table
  GET_ANODE_PACKET_DETAILS_TABEL: `${BASE_URL}/api/get-anode-packet-details-table`,

  // Fluewall Replacement History Table
  GET_FLUEWALL_REPLACEMET_HISTORY: `${BASE_URL}/api/fluewall-replacement-history-table`,
};

export const HEALTHCORE = {
  GET_HEALTH_SECTION_TABEL_DATA: (section, year) =>
    `${BASE_URL}/api/report/json/${section}?year=${year}`,

  CREATE_HEALTH_REMARKS: `${BASE_URL}/api/report/remarks`,

  GET_HEALTH_CORE_MONTHLY_SUMMARY: `${BASE_URL}/api/report/yearly-summary`,

  GET_HEATMAP_DATA: `${BASE_URL}/api/report/summary`,

  GET_HEALTH_GRAPH: `${BASE_URL}/api/report/condition-stats`,

  GET_LEGEND: `${BASE_URL}/api/report/score-legend`,
};

export const EXPORT_HEALTH = {
  GET_EXPORT_HEALTH_DATA: (section) =>
    `${BASE_URL}/api/report/excel/${section}`,
};