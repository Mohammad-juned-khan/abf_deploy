import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";

// Layout Components
import Sidebar from "../components/Sidebar";
import Spinner from "../components/Spinner";

// Auth & RBAC
import { checkAuthStatus } from "../features/auth/authSlice";
import { fetchMyPermissions } from "../features/permissions/permissionsSlice";
// import AnodeDetailsTabel from '../pages/MasterDb/AnodeDetails/AnodeDetailsTabel';
// import AnodePacketDetailsTabel from '../pages/MasterDb/AnodePacket/AnodePacketDetailsTabel';
import { usePermission } from "../rbac/usePermission";

// Auth
const Login = lazy(() => import("../pages/Auth/Login"));
const RegisterOTP = lazy(() => import("../pages/Users/RegisterOTP"));
const RegisterUser = lazy(() => import("../pages/Users/RegisterUser"));

// Dashboard
const Dashboard = lazy(() => import("../pages/Dashboard/Dashboard"));

//   Roles & Designation
const RolesManagement = lazy(() => import("../pages/Roles/RolesManagement"));
const DesignationManagment = lazy(
  () => import("../pages/Designations/DesignationManagment"),
);

// Users
const UserManagment = lazy(() => import("../pages/Users/UserManagment"));
const InviteUser = lazy(() => import("../pages/Users/InviteUser"));

// Analytics
const RoverData = lazy(() => import("../pages/Rover/RoverData"));
const FtaData = lazy(() => import("../pages/Surveillance/FtaData"));
const StatisticsPage = lazy(
  () => import("../pages/Placeholder/StatisticsPage"),
);

//Anode
const AnodePacket = lazy(() => import("../pages/AnodePackets/AnodePacket"));
const AnodeDetails = lazy(() => import("../pages/AnodeDetails/AnodeDetails"));
const AnodeStream = lazy(() => import("../pages/AnodeStream/AnodeStream"));

// Health Reports
const ManualEntryDashboard = lazy(
  () => import("../pages/HealthReport/ManualEntry/ManualEntryDashboard"),
);
const GenerateReportHome = lazy(
  () => import("../pages/HealthReport/GenerateReports/GenerateReportHome"),
);
const Dpr = lazy(() => import("../pages/HealthReport/GenerateReports/Dpr"));
const Mpr = lazy(() => import("../pages/HealthReport/GenerateReports/Mpr"));
const ScheduleTracker = lazy(
  () => import("../pages/HealthReport/ScheduleTracker/ScheduleTracker"),
);

// Notifications & Misc
const Notification = lazy(() => import("../pages/Notification/Notification"));
const SectionMaintenancePage = lazy(
  () => import("../pages/SectionMaintenance/SectionMaintenancePage"),
);

// Master DB
const MasterDb = lazy(() => import("../pages/MasterDb/MasterDb"));
const MasterHome = lazy(() => import("../pages/MasterDb/MasterHome"));

const ReportsHome = lazy(() => import("../pages/MasterDb/Reports/ReportsHome"));
const DprReportTable = lazy(
  () => import("../pages/MasterDb/Reports/DprReportTable"),
);
const MprReportTable = lazy(
  () => import("../pages/MasterDb/Reports/MprReportTable"),
);

const FtaDefectsTable = lazy(
  () => import("../pages/MasterDb/FTA/FtaDefectsTable"),
);
const RoverDefectsTable = lazy(
  () => import("../pages/MasterDb/Rover/RoverDefectsTable"),
);
const MasterDbUserTabel = lazy(
  () => import("../pages/MasterDb/Users/MasterDbUserTabel"),
);

// Master DB Manual Entry
const ManualDataEntryHome = lazy(
  () => import("../pages/MasterDb/ManualDataEntry/ManualDataEntryHome"),
);
const MasterDbBottomSlabTable = lazy(
  () => import("../pages/MasterDb/ManualDataEntry/MasterDbBottomSlabTable"),
);
const MasterDbBurnerCastingTable = lazy(
  () => import("../pages/MasterDb/ManualDataEntry/MasterDbBurnerCastingTable"),
);
const MasterDbCastIronRingTable = lazy(
  () => import("../pages/MasterDb/ManualDataEntry/MasterDbCastIronRingTable"),
);
const MasterDbCorbelUPlateTable = lazy(
  () => import("../pages/MasterDb/ManualDataEntry/MasterDbCorbelUPlateTable"),
);
const MasterDbERCleaningTable = lazy(
  () => import("../pages/MasterDb/ManualDataEntry/MasterDbERCleaningTable"),
);
const MasterDbFoldingDamperTable = lazy(
  () => import("../pages/MasterDb/ManualDataEntry/MasterDbFoldingDamperTable"),
);
const MasterDbHeadwallCastingTable = lazy(
  () =>
    import("../pages/MasterDb/ManualDataEntry/MasterDbHeadwallCastingTable"),
);
const MasterDbPeepHoleCoverTable = lazy(
  () => import("../pages/MasterDb/ManualDataEntry/MasterDbPeepHoleCoverTable"),
);
const MasterDbSectionMaintenanceTable = lazy(
  () =>
    import("../pages/MasterDb/ManualDataEntry/MasterDbSectionMaintenanceTable"),
);
const MasterDbStandSheetTable = lazy(
  () => import("../pages/MasterDb/ManualDataEntry/MasterDbStandSheetTable"),
);
const MasterDbTopBlockReplacementTable = lazy(
  () =>
    import("../pages/MasterDb/ManualDataEntry/MasterDbTopBlockReplacementTable"),
);


const MasterDbFluewallReplacementHistory = lazy(
  () => import("../pages/MasterDb/ManualDataEntry/MasterDbFluewallReplacementHistory"),
);
// masterdb-Anode packet & Anode Details

const AnodeDetailsTabel = lazy(
  () => import("../pages/MasterDb/AnodeDetails/AnodeDetailsTabel"),
);

const AnodePacketDetailsTabel = lazy(
  () => import("../pages/MasterDb/AnodePacket/AnodePacketDetailsTabel"),
);

// RoverInitialize

// const RoverInitialize = lazy(()=>{
// import ('../pages/RoverInitialize/RoverInitialize')
// })

import RoverInitialize from "../pages/RoverInitialize/RoverInitialize";

// import HealthDashboard from "../pages/HealthReport/Health/HealthCharts/HealthDashboard";
//import HealthSectionTabel from "../pages/HealthReport/Health/HealthSectionTabel";
//import HealthSectionTabel from "../pages/HealthReport/Health/HealthSection/HealthSectionTabel";
//import HealthReportGenerate from "../pages/HealthReport/Health/HealthReportGenerate";

import HealthReportLayout from "../pages/HealthReport/Health/HealthReportLayout";

import HealthReportGenerateLayout from "../pages/HealthReport/Health/HealthReportGenerateLayout";

import AbfFluHeatMap from "../pages/HealthReport/AbfFluWall/AbfFluHeatMap";

import AbfFluLayout from "../pages/HealthReport/AbfFluWall/AbfFluLayout";

import HealthSectionTabel from "../pages/HealthReport/Health/HealthSection/HealthSectionTabel";
// import HealthScoreTabel from "../pages/MasterDb/Health/HealthScoreTabel";

import HealthConditionTable from "../pages/MasterDb/Health/HealthConditionTabel";
import HealthDatewiseTabel from "../pages/MasterDb/Health/HealthDatewiseTabel";
import HealthScoreTabel from "../pages/MasterDb/Health/HealthScoreTabel";
import HealthHome from "../pages/MasterDb/Health/HealthHome";

import { Outlet } from "react-router-dom";
//  AUTH GUARD
const RequireAuth = ({ isAuthenticated, children }) =>
  isAuthenticated ? children : <Navigate to="/login" />;

//  PRIVATE ROUTES
function PrivateRoutes() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  // Sidebar toggle state
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  /* -------- RBAC Permissions -------- */
  const canViewDashboard = usePermission("view_dashboard");
  const canViewUsers = usePermission("read_user");
  const canViewRoles = usePermission("read_role");
  const canViewDesignation = usePermission("read_designation");
  const canViewAnalytics = usePermission("view_analytics");

  ////  RBAC PERMISSION for analytics

  const viewRoverData = usePermission("view_rover_data");
  const viewFtaData = usePermission("view_fta_data");

  ///////
  const canViewABFSummary = usePermission("view_abf_summary");

  // vaiew manual data entry
  const canViewManualRecords = usePermission("view_manual_record");

  // schedule tracker
  const canViewSeduleTracker = usePermission("view_schedule_tracker");

  // anode
  const canViewAnodePackets = usePermission("view_anode_packets");
  // master database

  const canViewMasterDb = usePermission("view_master_data");

  /* -------- Auth Check on App Load -------- */
  useEffect(() => {
    dispatch(checkAuthStatus());
  }, [dispatch]);

  /* -------- Fetch Permissions After Login -------- */
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchMyPermissions());
    }
  }, [dispatch, isAuthenticated]);

  /* -------- Default Redirect Route -------- */
  const defaultRoute = useMemo(() => {
    if (canViewDashboard) return "/dashboard";
    if (canViewUsers) return "/users";
    if (canViewRoles) return "/roles";
    if (canViewDesignation) return "/designation";
    if (canViewAnalytics) return "/statistics";
    // Master DB users
    if (canViewMasterDb) return "/masterDb";

    // Anode
    if (canViewAnodePackets) return "/anode-packets";

    // Manual / Schedule
    if (canViewManualRecords) return "/manualEntry-data";
    if (canViewSeduleTracker) return "/schedule-tracker";

    if (viewFtaData) return "/fta-data";
    if (canViewABFSummary) return "/abf-flu";
    if (viewRoverData) return "/rover-data";

    return "/dashboard";
  }, [
    canViewDashboard,
    canViewUsers,
    canViewRoles,
    canViewDesignation,
    canViewAnalytics,

    canViewMasterDb,
    viewRoverData,
    viewFtaData,
    canViewABFSummary,
    canViewManualRecords,
    canViewSeduleTracker,
    canViewAnodePackets,
  ]);

  //  RENDER

  return (
    <Suspense
      fallback={
        <div className="w-screen h-screen flex items-center justify-center">
          <Spinner />
        </div>
      }
    >
      <div className="flex">
        {/* Sidebar */}
        {isAuthenticated && (
          <Sidebar
            isSidebarOpen={isSidebarOpen}
            setIsSidebarOpen={setIsSidebarOpen}
          />
        )}

        {/* Main Content */}
        <div
          className={`flex-1 overflow-hidden transition-all duration-300 ${
            isAuthenticated
              ? isSidebarOpen
                ? "ml-64 pl-4"
                : "ml-20 pl-8"
              : "ml-0"
          }`}
        >
          <Routes>
            {/* Root */}
            <Route
              path="/"
              element={
                isAuthenticated ? (
                  <Navigate to={defaultRoute} />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />

            {/* Auth */}
            <Route
              path="/login"
              element={
                !isAuthenticated ? (
                  <Login />
                ) : (
                  <Navigate to={defaultRoute} replace />
                )
              }
            />

            {/* Dashboard */}
            <Route
              path="/dashboard"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <Dashboard />
                </RequireAuth>
              }
            />

            {/* Users */}
            <Route
              path="/users"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <UserManagment />
                </RequireAuth>
              }
            />

            {/* Users/invite */}
            <Route
              path="/users/invite"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <InviteUser />
                </RequireAuth>
              }
            />

            {/* Register */}
            <Route path="/register" element={<RegisterOTP />} />
            <Route path="/register/form" element={<RegisterUser />} />

            {/* Roles & Designation */}
            <Route
              path="/roles"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <RolesManagement />
                </RequireAuth>
              }
            />
            <Route
              path="/designation"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <DesignationManagment />
                </RequireAuth>
              }
            />

            {/* Analytics */}
            <Route
              path="/rover-initialize"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <RoverInitialize />
                </RequireAuth>
              }
            />

            {/* RoverData */}
            <Route
              path="/rover-data"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <RoverData />
                </RequireAuth>
              }
            />
            <Route
              path="/fta-data"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <FtaData />
                </RequireAuth>
              }
            />
            <Route
              path="/statistics"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <StatisticsPage />
                </RequireAuth>
              }
            />

            {/* Anode - stream*/}
            <Route
              path="/anode-stream"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <AnodeStream />
                </RequireAuth>
              }
            />
            {/* Anode - Details*/}
            <Route
              path="/anode-details"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <AnodeDetails />
                </RequireAuth>
              }
            />
            {/* Anode - Packets*/}
            <Route
              path="/anode-packets"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <AnodePacket />
                </RequireAuth>
              }
            />

            {/* Health */}
            <Route
              path="/manualEntry-data"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <ManualEntryDashboard />
                </RequireAuth>
              }
            />

            {/* Report dpr & mpr */}
            <Route
              path="/report"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <GenerateReportHome />
                </RequireAuth>
              }
            >
              <Route index element={<Navigate to="dpr" replace />} />
              <Route path="dpr" element={<Dpr />} />
              <Route path="mpr" element={<Mpr />} />
            </Route>

            {/* schedule Tracker*/}

            <Route
              path="/schedule-tracker"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <ScheduleTracker />
                </RequireAuth>
              }
            />

            {/* Misc */}
            <Route
              path="/notifications"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <Notification />
                </RequireAuth>
              }
            />

            {/* <Route path="/health-report-data">
           
              <Route element={<HealthReportLayout />}>
                <Route index element={null} />
              </Route>
              <Route
                path="/health-report-data"
                element={
                  <RequireAuth isAuthenticated={isAuthenticated}>
                    <HealthReportGenerateLayout />
                  </RequireAuth>
                }
              >
                <Route
                  path="section-table/:section/:year"
                  element={<HealthSectionTabel />}
                />
              </Route>
            </Route> */}

            <Route
              path="/health-report-data"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <Outlet />
                </RequireAuth>
              }
            >
              {/* Year list page */}
              <Route index element={<HealthReportLayout />} />

              {/* Section table layout wrapper */}
              <Route element={<HealthReportGenerateLayout />}>
                <Route
                  path="section-table/:section/:year"
                  element={<HealthSectionTabel />}
                />
              </Route>
            </Route>

            {/* section-maintenance */}
            <Route
              path="/section-maintenance"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <SectionMaintenancePage />
                </RequireAuth>
              }
            />
            {/* ABF FLUE  */}

            <Route
              path="/abf-flu"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <AbfFluLayout />
                </RequireAuth>
              }
            >
              <Route index element={<AbfFluHeatMap />} />
            </Route>

            {/* Master DB */}

            <Route
              path="/masterDb"
              element={
                <RequireAuth isAuthenticated={isAuthenticated}>
                  <MasterDb />
                </RequireAuth>
              }
            >
              <Route index element={<MasterHome />} />

              <Route path="reports" element={<ReportsHome />}>
                <Route index element={<Navigate to="dpr" replace />} />
                <Route path="dpr" element={<DprReportTable />} />
                <Route path="mpr" element={<MprReportTable />} />
              </Route>

              {/* Health Report */}

              <Route path="health" element={<HealthHome />}>
                <Route index element={<Navigate to="healthScore" replace />} />
                <Route
                  path="healthCondition"
                  element={<HealthConditionTable />}
                />
                <Route path="healthScore" element={<HealthScoreTabel />} />
                <Route
                  path="healthDatewise"
                  element={<HealthDatewiseTabel />}
                />
              </Route>

              {/* after */}

              <Route path="fta" element={<FtaDefectsTable />} />
              <Route path="rover" element={<RoverDefectsTable />} />
              <Route path="users" element={<MasterDbUserTabel />} />

              <Route path="manual" element={<ManualDataEntryHome />}>
                <Route index element={<Navigate to="bottom-slab" replace />} />
                <Route
                  path="bottom-slab"
                  element={<MasterDbBottomSlabTable />}
                />
                <Route
                  path="burner-casting"
                  element={<MasterDbBurnerCastingTable />}
                />
                <Route
                  path="cast-iron-ring"
                  element={<MasterDbCastIronRingTable />}
                />
                <Route
                  path="corbel-u-plate"
                  element={<MasterDbCorbelUPlateTable />}
                />
                <Route
                  path="er-cleaning"
                  element={<MasterDbERCleaningTable />}
                />
                <Route
                  path="folding-damper"
                  element={<MasterDbFoldingDamperTable />}
                />
                <Route
                  path="headwall-casting"
                  element={<MasterDbHeadwallCastingTable />}
                />
                <Route
                  path="peep-hole-cover"
                  element={<MasterDbPeepHoleCoverTable />}
                />
                <Route
                  path="section-maintenance"
                  element={<MasterDbSectionMaintenanceTable />}
                />
                <Route
                  path="stand-sheet"
                  element={<MasterDbStandSheetTable />}
                />
                <Route
                  path="top-block"
                  element={<MasterDbTopBlockReplacementTable />}
                />
                  <Route
                  path="fluewall-replacement"
                  element={<MasterDbFluewallReplacementHistory />}
                />
              </Route>

              {/* Anode detailas & Anode packet Details Tabel */}
              <Route path="AnodeDetails" element={<AnodeDetailsTabel />} />

              <Route path="AnodePacket" element={<AnodePacketDetailsTabel />} />
            </Route>
          </Routes>
        </div>
      </div>
    </Suspense>
  );
}

export default PrivateRoutes;
