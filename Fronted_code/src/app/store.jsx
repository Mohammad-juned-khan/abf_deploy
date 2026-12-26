import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../features/auth/authSlice";

import designationReducer from "../features/designations/designationSlice";

import invitationsReducer from "../features/invitations/invitationSlice";
import permissionsReducer from "../features/permissions/permissionsSlice";
import rolesReducer from "../features/roles/rolesSlice";
import usersReducer from "../features/users/usersSlice";

import sectionMaintenanceReduces from "../features/health/manualEntry/sectionMaintenanceSlice";

import erCleaningReducer from "../features/health/manualEntry/erCleaningSlice";

import bottomSlabReducer from "../features/health/manualEntry/bottomSlabSlice";
import castIronReducer from "../features/health/manualEntry/castIronSlice";
import corbelPlateReducer from "../features/health/manualEntry/corbelPlateSlice";
import peepHoleReducer from "../features/health/manualEntry/peepHoleSlice";
import standSheetReducer from "../features/health/manualEntry/standSheetSlice";
import topBlockReducer from "../features/health/manualEntry/topBlockSlice";

import burnerCastReducer from "../features/health/manualEntry/burnerCastSlice";

import foldingDamperReducer from "../features/health/manualEntry/foldingDamperSlice";
import headwallCastReducer from "../features/health/manualEntry/headwallCastSlice";

import kpiReducer from "../features/Kpi/kpiSlice";

import scheduleTrackerReducer from "../features/scheduleTracker/scheduleTrackerSlice";
import shiftInfoReducer from "../features/shiftInfo/shiftInfoSlice";

import FtaDataReducer from "../features/fta/ftaSlice";

import MasterDbReducer from "../features/masterDb/masterDbSlice";
import RoverDataReducer from "../features/rover/roverSlice";

import AnodeReducer from "../features/anode/anodeSlice";

import RoverInitiateReducer from "../features/roverInitiate/roverInitiateSlice";
import FluewallReplacementReducer from '../features/health/manualEntry/fluewallReplacementSlice';
import HealthCoreReducer from '../features/healthCore/healthCoreSlice'

import HeatMapCoreReducer from '../features/healthCore/heatmapSlice'
import { setupAxiosInterceptors } from "../api/axiosInstance";

import { combineReducers } from "@reduxjs/toolkit";

const appReducer = combineReducers({
  auth: authReducer,
  designations: designationReducer,
  roles: rolesReducer,
  users: usersReducer,
  permissions: permissionsReducer,
  invitations: invitationsReducer,
  sectionMaintenance: sectionMaintenanceReduces,
  erCleaning: erCleaningReducer,
  topBlock: topBlockReducer,
  bottomSlab: bottomSlabReducer,
  corbelPlate: corbelPlateReducer,
  castIron: castIronReducer,
  peepHole: peepHoleReducer,
  standSheet: standSheetReducer,
  burnerCast: burnerCastReducer,
  foldingDamper: foldingDamperReducer,
  headwallCast: headwallCastReducer,
  kpi: kpiReducer,
  scheduleTracker: scheduleTrackerReducer,
  shiftInfo: shiftInfoReducer,
  ftaData: FtaDataReducer,
  roverData: RoverDataReducer,
  masterDb: MasterDbReducer,
  anode: AnodeReducer,
  roverInitiate: RoverInitiateReducer,
  fluewallReplacement: FluewallReplacementReducer,
  healthCore: HealthCoreReducer,
  heatmap: HeatMapCoreReducer,
});

const rootReducer = (state, action) => {
  if (action.type === 'auth/logoutUser') {
    // Reset state to undefined, which triggers reducers to return initial state
    state = undefined;
  }
  return appReducer(state, action);
};

const store = configureStore({
  reducer: rootReducer,
});

// 🔥 ADD THIS LINE
setupAxiosInterceptors(store);

export default store;

//5-feb
// import { configureStore } from "@reduxjs/toolkit";

// import authReducer from "../features/auth/authSlice";

// import designationReducer from "../features/designations/designationSlice";

// import invitationsReducer from "../features/invitations/invitationSlice";
// import permissionsReducer from "../features/permissions/permissionsSlice";
// import rolesReducer from "../features/roles/rolesSlice";
// import usersReducer from "../features/users/usersSlice";

// import sectionMaintenanceReduces from "../features/health/manualEntry/sectionMaintenanceSlice";

// import erCleaningReducer from "../features/health/manualEntry/erCleaningSlice";

// import bottomSlabReducer from "../features/health/manualEntry/bottomSlabSlice";
// import castIronReducer from "../features/health/manualEntry/castIronSlice";
// import corbelPlateReducer from "../features/health/manualEntry/corbelPlateSlice";
// import peepHoleReducer from "../features/health/manualEntry/peepHoleSlice";
// import standSheetReducer from "../features/health/manualEntry/standSheetSlice";
// import topBlockReducer from "../features/health/manualEntry/topBlockSlice";

// import burnerCastReducer from "../features/health/manualEntry/burnerCastSlice";

// import foldingDamperReducer from "../features/health/manualEntry/foldingDamperSlice";
// import headwallCastReducer from "../features/health/manualEntry/headwallCastSlice";

// import kpiReducer from "../features/Kpi/kpiSlice";

// import scheduleTrackerReducer from "../features/scheduleTracker/scheduleTrackerSlice";
// import shiftInfoReducer from "../features/shiftInfo/shiftInfoSlice";

// import FtaDataReducer from "../features/fta/ftaSlice";

// import MasterDbReducer from "../features/masterDb/masterDbSlice";
// import RoverDataReducer from "../features/rover/roverSlice";

// import AnodeReducer from "../features/anode/anodeSlice";

// import RoverInitiateReducer from "../features/roverInitiate/roverInitiateSlice";
// import FluewallReplacementReducer from '../features/health/manualEntry/fluewallReplacementSlice';
// import HealthCoreReducer from '../features/healthCore/healthCoreSlice'

// import HeatMapCoreReducer from '../features/healthCore/heatmapSlice'
// import { setupAxiosInterceptors } from "../api/axiosInstance";

// const store = configureStore({
//   reducer: {
//     auth: authReducer,
//     designations: designationReducer,
//     roles: rolesReducer,
//     users: usersReducer,
//     permissions: permissionsReducer,
//     invitations: invitationsReducer,
//     sectionMaintenance: sectionMaintenanceReduces,
//     erCleaning: erCleaningReducer,
//     topBlock: topBlockReducer,
//     bottomSlab: bottomSlabReducer,
//     corbelPlate: corbelPlateReducer,
//     castIron: castIronReducer,
//     peepHole: peepHoleReducer,
//     standSheet: standSheetReducer,
//     burnerCast: burnerCastReducer,
//     foldingDamper: foldingDamperReducer,
//     headwallCast: headwallCastReducer,
//     kpi: kpiReducer,
//     scheduleTracker: scheduleTrackerReducer,
//     shiftInfo: shiftInfoReducer,
//     ftaData: FtaDataReducer,
//     roverData: RoverDataReducer,
//     masterDb: MasterDbReducer,
//     anode: AnodeReducer,
//     roverInitiate: RoverInitiateReducer,
//     fluewallReplacement:FluewallReplacementReducer,
//     healthCore:HealthCoreReducer,
//     heatmap: HeatMapCoreReducer

//   },
// });

// // 🔥 ADD THIS LINE
// setupAxiosInterceptors(store);

// export default store;
