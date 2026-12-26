import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logoutUser } from "../features/auth/authSlice";
import {
  ABFFluIcon,
  AnalyticsIcon,
  AnodeDetailsIcon,
  AnodepacketIcon,
  AnodeStreamIcon,
  DashboardIcon,
  DesignationIcon,
  FtaDataIcon,
  GeneratedReportIcon,
  HealthReportIcon,
  LogoutIcon,
  ManualDataEntryIcon,
  MasterDatabaseIcon,
  RolesIcon,
  RoverDataIcon,
  ScheduleTrackerIcon,
  SectionMaintenanceIcon,
  SidebarCloseIcon,
  SidebarOpenIcon,
  HealthReportDataIcon,
  UserIcon,
  RoverInitializeIcon,
  AnodePacketDetailIcon,
  UserManagmentIcon,
} from "../assets/icons/SidebarIcons";
//import Hindalco from "../assets/images/Hindalco-logo.png";


import bottom_back from "../assets/images/bottom_back.png";
import { usePermission } from "../rbac/usePermission";
import SidebarLink from "./SidebarLink";
import SidebarSubMenu from "./SidebarSubMenu";

export default function Sidebar({ isSidebarOpen, setIsSidebarOpen }) {
  const dispatch = useDispatch();
  // RBAC
  const canViewDashboard = usePermission("view_dashboard");
  const canViewAnalytics = usePermission("view_analytics");
  const canViewMasterDb = usePermission("view_master_data");
  const canViewAnodePackets = usePermission("view_anode_packets");
  const canViewManualRecords = usePermission("view_manual_record");
  const canViewReport = usePermission("view_reports");
  const canViewSeduleTracker = usePermission("view_schedule_tracker");
  const canViewUser = usePermission("view_user_details");
  const canReadRole = usePermission("read_role");
  const canReadDesignation = usePermission("read_designation");
  const canReadUser = usePermission("read_user");
  const viewRoverData = usePermission("view_rover_data");
  const viewFtaData = usePermission("view_fta_data");
  const canViewABFSummary = usePermission("view_abf_summary");

  const canShowUserManagement =
    canReadUser || canReadRole || canReadDesignation;

  const [dropDownOpen, setDropDownOpen] = useState(false);
  const [analyticsDropDownOpen, setAnalyticsDropDownOpen] = useState(false);
  const [healthReportDropDownOpen, setHealthReportDropDown] = useState(false);
  const [generatedReportOpen, setGeneratedReportOpen] = useState(false);
  const [anodeDropDownOpen, setAnodeDropDownOpen] = useState(false);

  // Exclusive Dropdown Logic
  const handleUserDropdown = () => {
    setDropDownOpen(!dropDownOpen);
    if (!dropDownOpen) {
      setAnalyticsDropDownOpen(false);
      setHealthReportDropDown(false);
      setAnodeDropDownOpen(false);
    }
  };

  const handleAnalyticsDropdown = () => {
    setAnalyticsDropDownOpen(!analyticsDropDownOpen);
    if (!analyticsDropDownOpen) {
      setDropDownOpen(false);
      setHealthReportDropDown(false);
      setAnodeDropDownOpen(false);
    }
  };

  const handleHealthReportDropdown = () => {
    setHealthReportDropDown(!healthReportDropDownOpen);
    if (!healthReportDropDownOpen) {
      setDropDownOpen(false);
      setAnalyticsDropDownOpen(false);
      setAnodeDropDownOpen(false);
    }
  };

  const handleAnodeDropdown = () => {
    setAnodeDropDownOpen(!anodeDropDownOpen);
    if (!anodeDropDownOpen) {
      setDropDownOpen(false);
      setAnalyticsDropDownOpen(false);
      setHealthReportDropDown(false);
    }
  };

  const location = useLocation();

  const userManagementRoutes = ["/users", "/roles", "/designation"];
  const analyticsRoutes = ["/rover-data", "/fta-data", "/rover-initialize"];
  const healthReportRoutes = [
    "/section-maintenance",
    "/abf-flu",
    "/report",
    "/health-report-data",
  ];
  const anodeRoutes = ["/anode-stream", "/anode-details", "/anode-packets"];

  useEffect(() => {
    const path = location.pathname;
    setDropDownOpen(userManagementRoutes.some((r) => path.startsWith(r)));
    setAnalyticsDropDownOpen(analyticsRoutes.some((r) => path.startsWith(r)));
    setHealthReportDropDown(healthReportRoutes.some((r) => path.startsWith(r)));
    setAnodeDropDownOpen(anodeRoutes.some((r) => path.startsWith(r)));
  }, [location.pathname]);

  const isActive = (path) => location.pathname === path;

  // Auto collapse sidebar on small screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1100 && isSidebarOpen) setIsSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isSidebarOpen, setIsSidebarOpen]);

  // Construct Data for SubMenus logic
  const userManagementItems = [
    canReadUser && {
      to: "/users",
      label: "Users",
      active: isActive("/users"),
      icon: <UserIcon active={isActive("/users")} />,
    },
    canReadRole && {
      to: "/roles",
      label: "Roles",
      active: isActive("/roles"),
      icon: <RolesIcon active={isActive("/roles")} />,
    },
    canReadDesignation && {
      to: "/designation",
      label: "Designation",
      active: isActive("/designation"),
      icon: <DesignationIcon active={isActive("/designation")} />,
    },
  ].filter(Boolean);

  const analyticsItems = [
    {
      to: "/rover-initialize",
      label: "Rover Initialize",
      active: isActive("/rover-initialize"),
      icon: <RoverInitializeIcon active={isActive("/rover-initialize")} />,
    },
    viewRoverData && {
      to: "/rover-data",
      label: "Rover Data",
      active: isActive("/rover-data"),
      icon: <RoverDataIcon active={isActive("/rover-data")} />,
    },
    viewFtaData && {
      to: "/fta-data",
      label: "FTA Data",
      active: isActive("/fta-data"),
      icon: <FtaDataIcon active={isActive("/fta-data")} />,
    },
  ].filter(Boolean);

  const healthReportItems = [
    {
      to: "/section-maintenance",
      label: "Section Maintenance",
      active: isActive("/section-maintenance"),
      icon: (
        <SectionMaintenanceIcon active={isActive("/section-maintenance")} />
      ),
    },

    canViewReport && {
      to: "/report",
      label: "Generated Reports",
      active: location.pathname.startsWith("/report"),
      icon: (
        <GeneratedReportIcon active={location.pathname.startsWith("/report")} />
      ),
    },

    canViewABFSummary && {
      to: "/abf-flu",
      label: "ABF Flue Summary",
      active: isActive("/abf-flu"),
      icon: <ABFFluIcon active={isActive("/abf-flu")} />,
    },
    {
      to: "/health-report-data",
      label: "Health Report",
      active: isActive("/health-report-data"),
      icon: <HealthReportDataIcon active={isActive("/health-report-data")} />,
    },
  ].filter(Boolean);

  const anodeItems = [
    {
      to: "/anode-stream",
      label: "Anode Stream",
      active: isActive("/anode-stream"),
      icon: <AnodeStreamIcon active={isActive("/anode-stream")} />,
    },
    {
      to: "/anode-details",
      label: "Anode Details",
      active: isActive("/anode-details"),
      icon: <AnodeDetailsIcon active={isActive("/anode-details")} />,
    },
    {
      to: "/anode-packets",
      label: "Anode Packets Details",
      active: isActive("/anode-packets"),
      icon: <AnodePacketDetailIcon active={isActive("/anode-packets")} />,
    },
  ];

  return (
    <aside
      className={`fixed top-2 left-0 ${
        isSidebarOpen ? "w-[16rem]" : "w-[101px]"
      } h-[98vh] w-[9vw] bg-white shadow-lg rounded-[1rem] p-4 flex flex-col gap-[10px] transition-all duration-300 ease-in-out font-urbanist`}
      style={{ marginLeft: "10px", marginRight: "8px", opacity: 1, zIndex: 40 }}
    >
      {/* Toggle button */}
      <div
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="absolute top-27 -right-4 bg-white flex items-center justify-center cursor-pointer hover:bg-gray-100 transition"
        style={{
          width: "26px",
          height: "26px",
          gap: "10px",
          transform: "rotate(-180deg)",
          opacity: 1,
          borderRadius: "5px",
          padding: "5px",
          boxShadow: "0 0 2px 2px rgba(40, 170, 225, 0.45)",
        }}
      >
        {isSidebarOpen ? <SidebarCloseIcon /> : <SidebarOpenIcon />}
      </div>

      {/* SIDEBAR CONTENT */}
      <div className="h-full flex flex-col justify-between z-20">
        {/* HINDALCO LOGO */}


        {/* mb-3 */}

        <div className="flex justify-center mb-3">
          {/* object-contain */}
          {/* <img
            src={Hindalco}
            alt="Hindalco logo"
            className=" object-contain  transition-all duration-300 ease-in-out"
          /> */}
        </div>

        {/* bar */}
{/* 
        <div className="w-[95%] mx-auto mb-4 border-t border-[#979797]"></div> */}

        {/* Nav Links */}
        <div className="flex-1 space-y-3 text-[#212121] z-20 overflow-y-auto no-scrollbar pb-20">
          {canViewDashboard && (
            <SidebarLink
              to="/dashboard"
              icon={<DashboardIcon active={isActive("/dashboard")} />}
              label="Dashboard"
              isOpen={isSidebarOpen}
              isActive={isActive("/dashboard")}
            />
          )}

          {/* USER MANAGEMENT */}
          {canShowUserManagement && (
            <SidebarSubMenu
              label="User Management"
              icon={<UserManagmentIcon />}
              isOpen={dropDownOpen}
              setIsOpen={handleUserDropdown}
              isSidebarOpen={isSidebarOpen}
              items={userManagementItems}
            />
          )}

          {/* ANALYTICS */}
          {canViewAnalytics && (
            <SidebarSubMenu
              label="Analytics"
              icon={<AnalyticsIcon />}
              isOpen={analyticsDropDownOpen}
              setIsOpen={handleAnalyticsDropdown}
              isSidebarOpen={isSidebarOpen}
              items={analyticsItems}
            />
          )}

          {/* MANUAL DATA ENTRY */}
          {canViewManualRecords && (
            <SidebarLink
              to="/manualEntry-data"
              icon={
                <ManualDataEntryIcon active={isActive("/manualEntry-data")} />
              }
              label="Manual Data Entry"
              isOpen={isSidebarOpen}
              isActive={isActive("/manualEntry-data")}
            />
          )}

          {/* HEALTH REPORT */}
          <SidebarSubMenu
            label="Report"
            icon={<HealthReportIcon active={isActive("/health-report")} />}
            isOpen={healthReportDropDownOpen}
            setIsOpen={handleHealthReportDropdown}
            isSidebarOpen={isSidebarOpen}
            items={healthReportItems}
          />

          {/* SCHEDULE TRACKER */}
          {canViewSeduleTracker && (
            <SidebarLink
              to="/schedule-tracker"
              icon={
                <ScheduleTrackerIcon active={isActive("/schedule-tracker")} />
              }
              label="Schedule Tracker"
              isOpen={isSidebarOpen}
              isActive={isActive("/schedule-tracker")}
            />
          )}

          {/* ANODE PACKETS */}
          {canViewAnodePackets && (
            <SidebarSubMenu
              label="Anode"
              icon={<AnodepacketIcon />}
              isOpen={anodeDropDownOpen}
              setIsOpen={handleAnodeDropdown}
              isSidebarOpen={isSidebarOpen}
              items={anodeItems}
            />
          )}

          {canViewMasterDb && (
            <SidebarLink
              to="/masterDb"
              icon={<MasterDatabaseIcon active={isActive("/masterDb")} />}
              label="Master Database"
              isOpen={isSidebarOpen}
              isActive={isActive("/masterDb")}
            />
          )}
        </div>

        {/* LOGOUT */}
        <div className="relative w-[16rem] flex justify-center mt-auto">
          <img
            src={bottom_back}
            alt="Bottom background"
            className="h-auto object-contain absolute pointer-events-none transition-all duration-300 ease-in-out"
            style={{
              bottom: isSidebarOpen ? "-19px" : "-16px",
              left: isSidebarOpen ? "43.9%" : "13.45%",
              width: isSidebarOpen ? "100%" : "39.5%",
              transform: "translate(-50%, 0)",
              objectFit: "cover",
              zIndex: 0,
              pointerEvents: "none",
              borderRadius: "0 0 1rem 1rem",
            }}
          />

          <div
            onClick={() => dispatch(logoutUser())}
            className={`absolute bottom-[10px] bg-[#FFFFFF] p-2 flex items-center justify-center gap-2 z-20 rounded-[0.8rem] transition-all duration-300 ease-in-out cursor-pointer hover:bg-gray-50`}
            style={{
              left: isSidebarOpen ? "50%" : "7%",
              transform: isSidebarOpen
                ? "translateX(-70%)"
                : "translateX(-40%)",
            }}
          >
            <div className="flex items-center gap-2 p-2 rounded-[0.8rem] text-[#DD0000] font-urbanist font-semibold text-[18px] leading-[20px] capitalize z-30 relative hover:opacity-80 transition">
              <LogoutIcon />
              <span
                className={`${isSidebarOpen ? "block w-[7rem]" : "hidden"}`}
              >
                Logout
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-[#2DAFE6] bg-opacity-40 z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </aside>
  );
}

// import { useEffect, useState } from "react";
// import { Link, useLocation } from "react-router-dom";
// import {
//   ABFFluIcon,
//   AnalyticsIcon,
//   AnodeDetailsIcon,
//   AnodepacketIcon,
//   AnodeStreamIcon,
//   // CornerIcon,
//   DashboardIcon,
//   DesignationIcon,
//   FtaDataIcon,
//   GeneratedReportIcon,
//   HealthReportIcon,
//   LogoutIcon,
//   ManualDataEntryIcon,
//   MasterDatabaseIcon,
//   MenuDownArrow,
//   MenuRightArrow,
//   RolesIcon,
//   RoverDataIcon,
//   ScheduleTrackerIcon,
//   SectionMaintenanceIcon,
//   SidebarCloseIcon,
//   SidebarOpenIcon,
//   // StatisticsIcon,
//   HealthReportDataIcon,
//   UserIcon,
//   RoverInitializeIcon,
//   AnodePacketDetailIcon,
//   UserManagmentIcon,
// } from "../assets/icons/SidebarIcons";
// import Hindalco from "../assets/images/Hindalco-logo.png";

// import bottom_back from "../assets/images/bottom_back.png";
// import { usePermission } from "../rbac/usePermission";

// import CornerIcon from "../assets/icons/SidebarCornerStructure";

// import { sidebarItemActive } from "./SidebarStyle";
// import { sidebarItemHover } from "./SidebarStyle";
// import { sidebarItemBase } from "./SidebarStyle";
// import { sidebarItemAlignment } from "./SidebarStyle";
// export default function Sidebar({ isSidebarOpen, setIsSidebarOpen }) {
//   // RBAC
//   const canViewDashboard = usePermission("view_dashboard");

//   const canViewAnalytics = usePermission("view_analytics");

//   const canViewMasterDb = usePermission("view_master_data");
//   const canViewAnodePackets = usePermission("view_anode_packets");

//   const canViewManualRecords = usePermission("view_manual_record");
//   const canViewReport = usePermission("view_reports");

//   const canViewSeduleTracker = usePermission("view_schedule_tracker");

//   // const canGenerateReportModule = usePermission('generate_report_module');

//   const canViewUser = usePermission("view_user_details");

//   const canReadRole = usePermission("read_role");

//   const canReadDesignation = usePermission("read_designation");

//   const canReadUser = usePermission("read_user");

//   // rover permission
//   const viewRoverData = usePermission("view_rover_data");

//   const viewFtaData = usePermission("view_fta_data");

//   const canViewABFSummary = usePermission("view_abf_summary");

//   const canShowUserManagement =
//     canReadUser || canReadRole || canReadDesignation;

//   const [dropDownOpen, setDropDownOpen] = useState(false);
//   const [analyticsDropDownOpen, setAnalyticsDropDownOpen] = useState(false);

//   const [healthReportDropDownOpen, setHealthReportDropDown] = useState(false);
//   const [generatedReportOpen, setGeneratedReportOpen] = useState(false);

//   const [anodeDropDownOpen, setAnodeDropDownOpen] = useState(false);

//   const handleGeneratedReportDropdown = (e) => {
//     e.stopPropagation(); //  prevents bubbling
//     setGeneratedReportOpen((prev) => !prev);
//   };

//   const handleUserDropdown = () => {
//     setDropDownOpen(!dropDownOpen);
//     if (!dropDownOpen) {
//       setAnalyticsDropDownOpen(false);
//       setHealthReportDropDown(false);
//       setAnodeDropDownOpen(false);
//     }
//   };

//   const handleAnalyticsDropdown = () => {
//     setAnalyticsDropDownOpen(!analyticsDropDownOpen);
//     if (!analyticsDropDownOpen) {
//       setDropDownOpen(false);
//       setHealthReportDropDown(false);
//       setAnodeDropDownOpen(false);
//     }
//   };

//   const handleHealthReportDropdown = () => {
//     setHealthReportDropDown(!healthReportDropDownOpen);

//     if (!healthReportDropDownOpen) {
//       // Close other dropdowns
//       setDropDownOpen(false);
//       setAnalyticsDropDownOpen(false);
//       setAnodeDropDownOpen(false);
//     }
//   };

//   const handleAnodeDropdown = () => {
//     setAnodeDropDownOpen(!anodeDropDownOpen);

//     if (!anodeDropDownOpen) {
//       // close other dropdowns
//       setDropDownOpen(false);
//       setAnalyticsDropDownOpen(false);
//       setHealthReportDropDown(false);
//     }
//   };

//   const location = useLocation();

//   /// ya yhas sa to
//   const userManagementRoutes = ["/users", "/roles", "/designation"];
//   const analyticsRoutes = ["/rover-data", "/fta-data", "/rover-initialize"];
//   const healthReportRoutes = [
//     "/section-maintenance",
//     "/abf-flu",
//     "/report",
//     "/health-report-data",
//   ];
//   const anodeRoutes = ["/anode-stream", "/anode-details", "/anode-packets"];

//   useEffect(() => {
//     const path = location.pathname;

//     // USER MANAGEMENT
//     setDropDownOpen(userManagementRoutes.some((r) => path.startsWith(r)));

//     // ANALYTICS
//     setAnalyticsDropDownOpen(analyticsRoutes.some((r) => path.startsWith(r)));

//     // HEALTH REPORT
//     setHealthReportDropDown(healthReportRoutes.some((r) => path.startsWith(r)));

//     // ANODE
//     setAnodeDropDownOpen(anodeRoutes.some((r) => path.startsWith(r)));
//   }, [location.pathname]);

//   // iska upper tak ya drodwon vala close hojaya normal sidebar ko click karna par

//   const isActive = (path) => location.pathname === path;

//   // Auto collapse sidebar on small screens
//   useEffect(() => {
//     const handleResize = () => {
//       if (window.innerWidth < 1100 && isSidebarOpen) setIsSidebarOpen(false);
//     };
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, [isSidebarOpen, setIsSidebarOpen]);

//   const userManagementItems = [
//     canReadUser && { to: "/users", label: "Users" },
//     canReadRole && { to: "/roles", label: "Roles" },
//     canReadDesignation && { to: "/designation", label: "Designation" },
//   ].filter(Boolean);

//   const healthReportItems = [
//     // canViewManualRecords && {
//     //   to: '/manualEntry-data',
//     //   label: 'Manual Data Entry',
//     // },
//     { to: "/section-maintenance", label: "Section Maintenance" },
//     canViewABFSummary && { to: "/abf-flu", label: "ABF Flu Summary" },

//     // canViewReport && { to: '/generation-report', label: 'Generated Reports' },
//     canViewReport && { to: "/report", label: "Generated Reports" },

//     { to: "/health-report-data", label: "Health Report Data" },
//   ].filter(Boolean);

//   const analyticsItems = [
//     viewRoverData && { to: "/rover-data", label: "Rover Data" },
//     viewFtaData && { to: "/fta-data", label: "FTA Data" },
//     // { to: "/statistics", label: "Statistics" },
//     { to: "/rover-initialize", label: "Rover Initialize" },
//   ].filter(Boolean);

//   const generatedReportItems = [
//     { to: "/report/dpr", label: "DPR" },
//     { to: "/report/mpr", label: "MPR" },
//   ];

//   // Anode

//   const AnodeItems = [
//     { to: "/anode-stream", label: "Anode Stream" },
//     { to: "/anode-details", label: "Anode Details" },
//     { to: "/anode-packets", label: "Anode Packet" },
//   ];

//   return (
//     <aside
//       className={`fixed top-2 left-0 ${
//         isSidebarOpen ? "w-[16rem]" : "w-[101px]"
//       } h-[98vh] w-[9vw] bg-white shadow-lg rounded-[1rem] p-6 flex flex-col gap-[10px] transition-all duration-300 ease-in-out `}
//       style={{ marginLeft: "10px", marginRight: "8px", opacity: 1 }}
//     >
//       {/* Toggle button */}

//       <div
//         onClick={() => setIsSidebarOpen(!isSidebarOpen)}
//         className="absolute top-27 -right-4 bg-white flex items-center justify-center cursor-pointer hover:bg-gray-100 transition"
//         style={{
//           width: "26px",
//           height: "26px",
//           gap: "10px",
//           transform: "rotate(-180deg)",
//           opacity: 1,
//           borderRadius: "5px",
//           padding: "5px",
//           boxShadow: "0 0 2px 2px rgba(40, 170, 225, 0.45)",
//         }}
//       >
//         {isSidebarOpen ? <SidebarCloseIcon /> : <SidebarOpenIcon />}
//       </div>

//       {/* SIDEBAR CONTENT */}
//       <div className="h-full flex flex-col justify-between z-20">
//         {/* HINDALCO LOGO */}
//         <div className="flex justify-center mb-6">
//           <img
//             src={Hindalco}
//             alt="Hindalco logo"
//             className="w-[8vw] h-[8vh] object-contain transition-all duration-300  ease-in-out"
//           />
//         </div>

//         <div className="w-[95%] mx-auto mb-4 border-t border-[#979797]"></div>

//         {/* Nav Links */}
//         <div className="flex-1 space-y-2 text-[#212121] z-20 ">
//           {canViewDashboard && (
//             <SidebarLink
//               to="/dashboard"
//               icon={<DashboardIcon active={isActive("/dashboard")} />}
//               label="Dashboard"
//               isOpen={isSidebarOpen}
//               isActive={isActive("/dashboard")}
//             />
//           )}

//           {/* USER MANAGMENT DROPDOWN */}

//           {canShowUserManagement && (
//             <div
//               className={`${
//                 dropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"
//               } rounded-[6px]`}
//             >
//               <button
//                 onClick={handleUserDropdown}
//                 className="flex items-center justify-between w-full p-3 rounded-lg   transition-all duration-300 ease-in-out
//               {`${
//               dropDownOpen ? 'bg-[#EAF7FD]' : 'bg-transparent'
//             } rounded-[6px]`}
//               "
//               >
//                 <div className="flex items-center gap-3">
//                   <UserManagmentIcon />
//                   {isSidebarOpen && (
//                     <span className="text-[0.95rem] font-semibold whitespace-nowrap ">
//                       User Management
//                     </span>
//                   )}
//                 </div>

//                 {isSidebarOpen && (
//                   <span className="text-[#212121] text-shadow-md ml-2 flex items-center">
//                     {dropDownOpen ? <MenuDownArrow /> : <MenuRightArrow />}
//                   </span>
//                 )}
//               </button>

//               {dropDownOpen && (
//                 <div
//                   className={`relative space-y-1 font-medium items-center overflow-visible transition-all duration-300 ${
//                     isSidebarOpen
//                       ? "ml-3 pl-5 text-[0.9rem]"
//                       : "ml-4 pl-0 text-[0.75rem]"
//                   }`}
//                 >
//                   {/* Corner connector visible in both states */}

//                   <div
//                     className={`absolute transition-all duration-300 ${
//                       isSidebarOpen
//                         ? "-left-[-5px] top-[4px] opacity-100"
//                         : "-left-[4.5px] -top-[1px] opacity-90"
//                     }`}
//                   >
//                     <CornerIcon
//                       itemsCount={userManagementItems.length}
//                       isCollapsed={!isSidebarOpen}
//                     />
//                   </div>

//                   {/* USERS */}

//                   {canReadUser && (
//                     <Link
//                       to="/users"
//                       className={`${sidebarItemBase}
//       ${isActive("/users") ? sidebarItemActive : sidebarItemHover}
//       ${sidebarItemAlignment(isSidebarOpen)}
//     `}
//                       title={!isSidebarOpen ? "Users" : ""}
//                     >
//                       <UserIcon active={isActive("/users")} />
//                       {isSidebarOpen && <span>Users</span>}
//                     </Link>
//                   )}

//                   {/* ROLES */}

//                   {canReadRole && (
//                     <Link
//                       to="/roles"
//                       className={`${sidebarItemBase}
//       ${isActive("/roles") ? sidebarItemActive : sidebarItemHover}
//       ${sidebarItemAlignment(isSidebarOpen)}
//     `}
//                       title={!isSidebarOpen ? "Roles" : ""}
//                     >
//                       <RolesIcon active={isActive("/roles")} />
//                       {isSidebarOpen && <span>Roles</span>}
//                     </Link>
//                   )}

//                   {/* DESIGNATION */}

//                   {canReadDesignation && (
//                     <Link
//                       to="/designation"
//                       className={`${sidebarItemBase}
//                       ${isActive("/designation") ? sidebarItemActive : sidebarItemHover}
//       ${sidebarItemAlignment(isSidebarOpen)}
//     `}
//                       title={!isSidebarOpen ? "Designation" : ""}
//                     >
//                       <DesignationIcon active={isActive("/designation")} />
//                       {isSidebarOpen && <span>Designation</span>}
//                     </Link>
//                   )}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* ANALYTICS  DROPDOWN */}

//           {canViewAnalytics && (
//             <div
//               className={`${
//                 analyticsDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"
//               } rounded-[6px]`}
//             >
//               <button
//                 onClick={handleAnalyticsDropdown}
//                 className="flex items-center justify-between w-full p-3 rounded-lg   transition-all duration-300 ease-in-out
//               {`${
//                analyticsDropDownOpen ? 'bg-[#EAF7FD]' : 'bg-transparent'
//             } rounded-[6px]`}
//               "
//               >
//                 <span className="flex items-center gap-3 text-base font-medium">
//                   <AnalyticsIcon />
//                   {isSidebarOpen && "Analytics"}
//                 </span>
//                 {isSidebarOpen && (
//                   <span className="text-shadow-md text-[#212121]">
//                     {analyticsDropDownOpen ? (
//                       <MenuDownArrow />
//                     ) : (
//                       <MenuRightArrow />
//                     )}
//                   </span>
//                 )}
//               </button>

//               {analyticsDropDownOpen && (
//                 <div
//                   className={`relative space-y-1.5 font-medium overflow-visible transition-all duration-300 ${
//                     isSidebarOpen
//                       ? "ml-3 pl-5 text-[0.9rem]"
//                       : "ml-3 pl-1 text-[0.75rem]"
//                   }`}
//                 >
//                   {/* Corner connector visible in both states */}

//                   <div
//                     className={`absolute transition-all duration-300 ${
//                       isSidebarOpen
//                         ? "-left-[-5px] top-[1px] opacity-100"
//                         : "-left-[4px] -top-[3px] opacity-90"
//                     }`}
//                   >
//                     <CornerIcon
//                       itemsCount={analyticsItems.length}
//                       isCollapsed={!isSidebarOpen}
//                     />
//                   </div>

//                   {/* Rover Initialize */}
//                   <Link
//                     to="/rover-initialize"
//                     className={`flex items-center gap-1 rounded-md p-1 ml-[0.2rem]
//       transition-all duration-300 ease-in-out
//       ${isActive("/rover-initialize") ? sidebarItemActive : sidebarItemHover}
//       ${sidebarItemAlignment(isSidebarOpen)}
//     `}
//                     title={!isSidebarOpen ? "Rover Initialize" : ""}
//                   >
//                     <RoverInitializeIcon
//                       active={isActive("/rover-initialize")}
//                     />
//                     {isSidebarOpen && <span>Rover Initialize</span>}
//                   </Link>

//                   {/* ROVER DATA */}
//                   {viewRoverData && (
//                     <Link
//                       to="/rover-data"
//                       className={`${sidebarItemBase}
//       ${isActive("/rover-data") ? sidebarItemActive : sidebarItemHover}
//       ${sidebarItemAlignment(isSidebarOpen)}
//     `}
//                       title={!isSidebarOpen ? "Rover Data" : ""}
//                     >
//                       <RoverDataIcon active={isActive("/rover-data")} />
//                       {isSidebarOpen && <span>Rover Data</span>}
//                     </Link>
//                   )}

//                   {viewFtaData && (
//                     <Link
//                       to="/fta-data"
//                       className={`${sidebarItemBase}
//       ${isActive("/fta-data") ? sidebarItemActive : sidebarItemHover}
//       ${sidebarItemAlignment(isSidebarOpen)}
//     `}
//                       title={!isSidebarOpen ? "FTA Data" : ""}
//                     >
//                       <FtaDataIcon active={isActive("/fta-data")} />
//                       {isSidebarOpen && <span>FTA Data</span>}
//                     </Link>
//                   )}

//                   {/* STATISTICS */}

//                   {/* <Link
//                     to="/statistics"
//                     className={`${sidebarItemBase}
//     ${
//       isActive("/statistics")
//         ? sidebarItemActive
//         :  sidebarItemHover
//     }
//     ${sidebarItemAlignment(isSidebarOpen)}
//   `}
//                     title={!isSidebarOpen ? "Statistics" : ""}
//                   >
//                     <StatisticsIcon active={isActive("/statistics")} />
//                     {isSidebarOpen && <span>Statistics</span>}
//                   </Link> */}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Manual Date Entry move above Report */}

//           {canViewManualRecords && (
//             <SidebarLink
//               to="/manualEntry-data"
//               icon={
//                 <ManualDataEntryIcon active={isActive("/manualEntry-data")} />
//               }
//               label="Manual Data Entry"
//               isOpen={isSidebarOpen}
//               isActive={isActive("/manualEntry-data")}
//             />
//           )}
//           {/* HEALTH REPORT DROPDOWN */}

//           <div
//             className={`${
//               healthReportDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"
//             } rounded-[6px]`}
//           >
//             {/* Dropdown Button */}
//             <button
//               onClick={handleHealthReportDropdown}
//               className={`flex items-center justify-between w-full p-3 rounded-lg
//       transition-all duration-300 ease-in-out
//       ${healthReportDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"}
//     `}
//             >
//               {/* Left side text + icon */}
//               <div className="flex items-center gap-3">
//                 <HealthReportIcon active={isActive("/health-report")} />

//                 {isSidebarOpen && (
//                   <span className="text-base font-medium whitespace-nowrap">
//                     Report
//                   </span>
//                 )}
//               </div>

//               {/* Right side dropdown icon */}
//               {isSidebarOpen && (
//                 <span className="text-[#212121] ml-2 flex items-center justify-center">
//                   {healthReportDropDownOpen ? (
//                     <MenuDownArrow />
//                   ) : (
//                     <MenuRightArrow />
//                   )}
//                 </span>
//               )}
//             </button>

//             {/* Dropdown content */}
//             {healthReportDropDownOpen && (
//               <div
//                 className={`relative space-y-1.5 font-medium overflow-visible transition-all duration-300 ${
//                   isSidebarOpen
//                     ? "ml-3 pl-5 text-[0.9rem]"
//                     : "ml-4 pl-0 text-[0.75rem]"
//                 }`}
//               >
//                 {/* Connector icon */}

//                 <div
//                   className={`absolute transition-all duration-300 ${
//                     isSidebarOpen
//                       ? "left-[4px] top-1"
//                       : "-left-[10px] -top-[-1px]"
//                   }`}
//                 >
//                   <CornerIcon
//                     itemsCount={healthReportItems.length}
//                     isCollapsed={!isSidebarOpen}
//                   />
//                 </div>

//                 {/* Section Maintenance */}

//                 <Link
//                   to="/section-maintenance"
//                   className={`${sidebarItemBase}
//     ${isActive("/section-maintenance") ? sidebarItemActive : sidebarItemHover}
//     ${sidebarItemAlignment(isSidebarOpen)}
//   `}
//                   title={!isSidebarOpen ? "Section Maintenance" : ""}
//                 >
//                   <SectionMaintenanceIcon
//                     active={isActive("/section-maintenance")}
//                   />
//                   {isSidebarOpen && (
//                     <span className="whitespace-nowrap">
//                       Section Maintenance
//                     </span>
//                   )}
//                 </Link>

//                 {/* ABF Flu Summary */}
//                 {canViewABFSummary && (
//                   <Link
//                     to="/abf-flu"
//                     className={`${sidebarItemBase}
//     ${isActive("/abf-flu") ? sidebarItemActive : sidebarItemHover}
//     ${sidebarItemAlignment(isSidebarOpen)}
//   `}
//                     title={!isSidebarOpen ? "ABF Flu Summary" : ""}
//                   >
//                     <ABFFluIcon active={isActive("/abf-flu")} />
//                     {isSidebarOpen && (
//                       <span className="ml-[-3px]  flex items-center justify-center ">
//                         ABF Flu Summary
//                       </span>
//                     )}
//                   </Link>
//                 )}

//                 {/* Generated Reports */}

//                 {canViewReport && (
//                   <Link
//                     to="/report"
//                     className={`${sidebarItemBase}
//       ${
//         location.pathname.startsWith("/report")
//           ? sidebarItemActive
//           : sidebarItemHover
//       }
//       ${sidebarItemAlignment(isSidebarOpen)}
//     `}
//                     title={!isSidebarOpen ? "Generated Reports" : ""}
//                   >
//                     <GeneratedReportIcon
//                       active={location.pathname.startsWith("/report")}
//                     />
//                     {isSidebarOpen && <span>Generated Reports</span>}
//                   </Link>
//                 )}

//                 {/* Health report Core  */}

//                 <Link
//                   to="/health-report-data"
//                   className={`${sidebarItemBase}
//     ${isActive("/health-report-data") ? sidebarItemActive : sidebarItemHover}
//     ${sidebarItemAlignment(isSidebarOpen)}
//   `}
//                   title={!isSidebarOpen ? "health-report-data" : ""}
//                 >
//                   <HealthReportDataIcon
//                     active={isActive("/health-report-data")}
//                   />
//                   {isSidebarOpen && (
//                     <span className="whitespace-nowrap">Health Report</span>
//                   )}
//                 </Link>
//               </div>
//             )}
//           </div>

//           {/* Scheduler tracker move outside  */}

//           {canViewSeduleTracker && (
//             <SidebarLink
//               to="/schedule-tracker"
//               icon={
//                 <ScheduleTrackerIcon active={isActive("/schedule-tracker")} />
//               }
//               label="Schedule Tracker"
//               isOpen={isSidebarOpen}
//               isActive={isActive("/schedule-tracker")}
//             />
//           )}

//           {/* Anode packet dropdown */}

//           {canViewAnodePackets && (
//             <div
//               className={`${
//                 anodeDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"
//               } rounded-[6px]`}
//             >
//               {/* DROPDOWN BUTTON */}
//               <button
//                 onClick={handleAnodeDropdown}
//                 className={`flex items-center justify-between w-full p-3 rounded-lg
//         transition-all duration-300 ease-in-out
//         ${anodeDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"}`}
//               >
//                 <div className="flex items-center gap-3">
//                   <AnodepacketIcon />

//                   {isSidebarOpen && (
//                     <span className="text-[0.95rem] font-semibold leading-[20px]">
//                       Anode
//                     </span>
//                   )}
//                 </div>

//                 {isSidebarOpen && (
//                   <span className="text-[#212121] ml-2 flex items-center">
//                     {anodeDropDownOpen ? <MenuDownArrow /> : <MenuRightArrow />}
//                   </span>
//                 )}
//               </button>

//               {/* DROPDOWN ITEMS */}
//               {anodeDropDownOpen && (
//                 <div
//                   className={`relative space-y-1 font-medium overflow-visible transition-all duration-300
//           ${isSidebarOpen ? "ml-3 pl-5 text-[0.83rem]" : "ml-4 pl-0 text-[0.75rem]"}`}
//                 >
//                   {/* Connector icon */}
//                   <div
//                     className={`absolute transition-all duration-300
//             ${isSidebarOpen ? "-left-[-5px] top-[0.1px]" : "-left-[4px] -top-[-1px]"}`}
//                   >
//                     <CornerIcon
//                       itemsCount={AnodeItems.length}
//                       isCollapsed={!isSidebarOpen}
//                     />
//                   </div>

//                   {/* ========== Anode Stream ========== */}
//                   <Link
//                     to="/anode-stream"
//                     className={`${sidebarItemBase}
//             ${isActive("/anode-stream") ? sidebarItemActive : sidebarItemHover}
//             ${sidebarItemAlignment(isSidebarOpen)}
//           `}
//                     title={!isSidebarOpen ? "Anode Stream" : ""}
//                   >
//                     <div className="w-[20px] h-[20px] flex items-center justify-center">
//                       <AnodeStreamIcon active={isActive("/anode-stream")} />
//                     </div>

//                     {isSidebarOpen && (
//                       <span className="whitespace-nowrap leading-[20px]">
//                         Anode Stream
//                       </span>
//                     )}
//                   </Link>

//                   {/* ========== Anode Details ========== */}
//                   <Link
//                     to="/anode-details"
//                     className={`${sidebarItemBase}
//             ${isActive("/anode-details") ? sidebarItemActive : sidebarItemHover}
//             ${sidebarItemAlignment(isSidebarOpen)}
//           `}
//                     title={!isSidebarOpen ? "Anode Details" : ""}
//                   >
//                     <div className="w-[20px] h-[20px] flex items-center justify-center">
//                       <AnodeDetailsIcon active={isActive("/anode-details")} />
//                     </div>

//                     {isSidebarOpen && (
//                       <span className="whitespace-nowrap leading-[20px]">
//                         Anode Details
//                       </span>
//                     )}
//                   </Link>

//                   {/* ========== Anode Packets Details ========== */}
//                   <Link
//                     to="/anode-packets"
//                     className={`${sidebarItemBase}
//             ${isActive("/anode-packets") ? sidebarItemActive : sidebarItemHover}
//             ${sidebarItemAlignment(isSidebarOpen)}
//           `}
//                     title={!isSidebarOpen ? "Anode Packets Details" : ""}
//                   >
//                     <div className="w-[20px] h-[20px] flex items-center justify-center">
//                       <AnodePacketDetailIcon
//                         active={isActive("/anode-packets")}
//                       />
//                     </div>

//                     {isSidebarOpen && (
//                       <span className="whitespace-nowrap leading-[20px]">
//                         Anode Packets Details
//                       </span>
//                     )}
//                   </Link>
//                 </div>
//               )}
//             </div>
//           )}

//           {canViewMasterDb && (
//             <SidebarLink
//               to="/masterDb"
//               icon={<MasterDatabaseIcon active={isActive("/masterDb")} />}
//               label="Master Database"
//               isOpen={isSidebarOpen}
//               isActive={isActive("/masterDb")}
//             />
//           )}
//         </div>

//         {/* Logout */}

//         <div className="relative w-[16rem] flex justify-center">
//           <img
//             src={bottom_back}
//             alt="Bottom background"
//             className="h-auto object-contain absolute pointer-events-none transition-all duration-300 ease-in-out"
//             style={{
//               bottom: "-44px",
//               left: "40.5%",
//               width: isSidebarOpen ? "16rem" : "8.5rem",
//               transform: isSidebarOpen
//                 ? "translate(-50%, -6%) scale(1) "
//                 : "translate(-107%, -15%) scale(0.75)",
//               transformOrigin: "center bottom",
//               zIndex: 0,
//             }}
//           />

//           <div
//             className={`absolute bottom-[10px] bg-[#FFFFFF] p-2  flex items-center justify-center gap-2 z-20 rounded-[0.8rem] transition-all duration-300  ease-in-out `}
//             style={{
//               left: isSidebarOpen ? "50%" : "7%",
//               transform: isSidebarOpen
//                 ? "translateX(-70%)"
//                 : "translateX(-40%)",
//             }}
//           >
//             <Link
//               to="/logout"
//               className="flex items-center gap-2 p-2 rounded-[0.8rem] cursor-pointer text-[#DD0000] font-urbanist font-semibold text-[18px] leading-[20px] capitalize z-30 relative hover:opacity-80 transition"
//             >
//               <LogoutIcon />
//               <span
//                 className={`${isSidebarOpen ? "block w-[7rem]" : "hidden"}`}
//               >
//                 Logout
//               </span>
//             </Link>
//           </div>
//         </div>
//       </div>
//       {/* Mobile overlay */}
//       {isSidebarOpen && (
//         <div
//           className="fixed inset-0 bg-[#2DAFE6] bg-opacity-40 z-30 md:hidden"
//           onClick={() => setIsSidebarOpen(false)}
//         />
//       )}
//     </aside>
//   );
// }

// function SidebarLink({ to, icon, label, isOpen, isActive }) {
//   return (
//     <Link
//       to={to}
//       className={`group flex items-center gap-3 px-3.5 py-2 rounded-lg transition-all duration-300 ease-in-out
//         ${
//           isActive
//             ? "text-[#2DAFE6] bg-[#E5F2FD] font-semibold font-urbanist"
//             : "text-[#212121] hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
//         }`}
//     >
//       {icon}
//       {isOpen && (
//         <span
//           className="font-urbanist font-semibold capitalize leading-[1.4] tracking-normal
//            text-[0.85rem] sm:text-[0.9rem] md:text-[0.95rem] lg:text-[1rem]"
//         >
//           {label}
//         </span>
//       )}
//     </Link>
//   );
// }

// 5-feb
// import { useEffect, useState } from "react";
// import { Link, useLocation } from "react-router-dom";
// import {
//   ABFFluIcon,
//   AnalyticsIcon,
//   AnodeDetailsIcon,
//   AnodepacketIcon,
//   AnodeStreamIcon,
//   // CornerIcon,
//   DashboardIcon,
//   DesignationIcon,
//   FtaDataIcon,
//   GeneratedReportIcon,
//   HealthReportIcon,
//   LogoutIcon,
//   ManualDataEntryIcon,
//   MasterDatabaseIcon,
//   MenuDownArrow,
//   MenuRightArrow,
//   RolesIcon,
//   RoverDataIcon,
//   ScheduleTrackerIcon,
//   SectionMaintenanceIcon,
//   SidebarCloseIcon,
//   SidebarOpenIcon,
//   // StatisticsIcon,
//   HealthReportDataIcon,
//   UserIcon,
//   RoverInitializeIcon,
//   AnodePacketDetailIcon,
//   UserManagmentIcon,
// } from "../assets/icons/SidebarIcons";
// import Hindalco from "../assets/images/Hindalco-logo.png";

// import bottom_back from "../assets/images/bottom_back.png";
// import { usePermission } from "../rbac/usePermission";

// import CornerIcon from "../assets/icons/SidebarCornerStructure";

// import { sidebarItemActive } from "./SidebarStyle";
// import { sidebarItemHover } from "./SidebarStyle";
// import { sidebarItemBase } from "./SidebarStyle";
// import { sidebarItemAlignment } from "./SidebarStyle";
// export default function Sidebar({ isSidebarOpen, setIsSidebarOpen }) {
//   // RBAC
//   const canViewDashboard = usePermission("view_dashboard");

//   const canViewAnalytics = usePermission("view_analytics");

//   const canViewMasterDb = usePermission("view_master_data");
//   const canViewAnodePackets = usePermission("view_anode_packets");

//   const canViewManualRecords = usePermission("view_manual_record");
//   const canViewReport = usePermission("view_reports");

//   const canViewSeduleTracker = usePermission("view_schedule_tracker");

//   // const canGenerateReportModule = usePermission('generate_report_module');

//   const canViewUser = usePermission("view_user_details");

//   const canReadRole = usePermission("read_role");

//   const canReadDesignation = usePermission("read_designation");

//   const canReadUser = usePermission("read_user");

//   // rover permission
//   const viewRoverData = usePermission("view_rover_data");

//   const viewFtaData = usePermission("view_fta_data");

//   const canViewABFSummary = usePermission("view_abf_summary");

//   const canShowUserManagement =
//     canReadUser || canReadRole || canReadDesignation;

//   const [dropDownOpen, setDropDownOpen] = useState(false);
//   const [analyticsDropDownOpen, setAnalyticsDropDownOpen] = useState(false);

//   const [healthReportDropDownOpen, setHealthReportDropDown] = useState(false);
//   const [generatedReportOpen, setGeneratedReportOpen] = useState(false);

//   const [anodeDropDownOpen, setAnodeDropDownOpen] = useState(false);

//   const handleGeneratedReportDropdown = (e) => {
//     e.stopPropagation(); //  prevents bubbling
//     setGeneratedReportOpen((prev) => !prev);
//   };

//   const handleUserDropdown = () => {
//     setDropDownOpen(!dropDownOpen);
//     if (!dropDownOpen) {
//       setAnalyticsDropDownOpen(false);
//       setHealthReportDropDown(false);
//       setAnodeDropDownOpen(false);
//     }
//   };

//   const handleAnalyticsDropdown = () => {
//     setAnalyticsDropDownOpen(!analyticsDropDownOpen);
//     if (!analyticsDropDownOpen) {
//       setDropDownOpen(false);
//       setHealthReportDropDown(false);
//       setAnodeDropDownOpen(false);
//     }
//   };

//   const handleHealthReportDropdown = () => {
//     setHealthReportDropDown(!healthReportDropDownOpen);

//     if (!healthReportDropDownOpen) {
//       // Close other dropdowns
//       setDropDownOpen(false);
//       setAnalyticsDropDownOpen(false);
//       setAnodeDropDownOpen(false);
//     }
//   };

//   const handleAnodeDropdown = () => {
//     setAnodeDropDownOpen(!anodeDropDownOpen);

//     if (!anodeDropDownOpen) {
//       // close other dropdowns
//       setDropDownOpen(false);
//       setAnalyticsDropDownOpen(false);
//       setHealthReportDropDown(false);
//     }
//   };

//   const location = useLocation();

//   /// ya yhas sa to
//   const userManagementRoutes = ["/users", "/roles", "/designation"];
//   const analyticsRoutes = ["/rover-data", "/fta-data", "/rover-initialize"];
//   const healthReportRoutes = [
//     "/section-maintenance",
//     "/abf-flu",
//     "/report",
//     "/health-report-data",
//   ];
//   const anodeRoutes = ["/anode-stream", "/anode-details", "/anode-packets"];

//   useEffect(() => {
//     const path = location.pathname;

//     // USER MANAGEMENT
//     setDropDownOpen(userManagementRoutes.some((r) => path.startsWith(r)));

//     // ANALYTICS
//     setAnalyticsDropDownOpen(analyticsRoutes.some((r) => path.startsWith(r)));

//     // HEALTH REPORT
//     setHealthReportDropDown(healthReportRoutes.some((r) => path.startsWith(r)));

//     // ANODE
//     setAnodeDropDownOpen(anodeRoutes.some((r) => path.startsWith(r)));
//   }, [location.pathname]);

//   // iska upper tak ya drodwon vala close hojaya normal sidebar ko click karna par

//   const isActive = (path) => location.pathname === path;

//   // Auto collapse sidebar on small screens
//   useEffect(() => {
//     const handleResize = () => {
//       if (window.innerWidth < 1100 && isSidebarOpen) setIsSidebarOpen(false);
//     };
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, [isSidebarOpen, setIsSidebarOpen]);

//   const userManagementItems = [
//     canReadUser && { to: "/users", label: "Users" },
//     canReadRole && { to: "/roles", label: "Roles" },
//     canReadDesignation && { to: "/designation", label: "Designation" },
//   ].filter(Boolean);

//   const healthReportItems = [
//     // canViewManualRecords && {
//     //   to: '/manualEntry-data',
//     //   label: 'Manual Data Entry',
//     // },
//     { to: "/section-maintenance", label: "Section Maintenance" },
//     canViewABFSummary && { to: "/abf-flu", label: "ABF Flu Summary" },

//     // canViewReport && { to: '/generation-report', label: 'Generated Reports' },
//     canViewReport && { to: "/report", label: "Generated Reports" },

//     { to: "/health-report-data", label: "Health Report Data" },
//   ].filter(Boolean);

//   const analyticsItems = [
//     viewRoverData && { to: "/rover-data", label: "Rover Data" },
//     viewFtaData && { to: "/fta-data", label: "FTA Data" },
//     // { to: "/statistics", label: "Statistics" },
//     { to: "/rover-initialize", label: "Rover Initialize" },
//   ].filter(Boolean);

//   const generatedReportItems = [
//     { to: "/report/dpr", label: "DPR" },
//     { to: "/report/mpr", label: "MPR" },
//   ];

//   // Anode

//   const AnodeItems = [
//     { to: "/anode-stream", label: "Anode Stream" },
//     { to: "/anode-details", label: "Anode Details" },
//     { to: "/anode-packets", label: "Anode Packet" },
//   ];

//   return (
//     <aside
//       className={`fixed top-2 left-0 ${
//         isSidebarOpen ? "w-[16rem]" : "w-[101px]"
//       } h-[98vh] w-[9vw] bg-white shadow-lg rounded-[1rem] p-6 flex flex-col gap-[10px] transition-all duration-300 ease-in-out `}
//       style={{ marginLeft: "10px", marginRight: "8px", opacity: 1 }}
//     >
//       {/* Toggle button */}

//       <div
//         onClick={() => setIsSidebarOpen(!isSidebarOpen)}
//         className="absolute top-27 -right-4 bg-white flex items-center justify-center cursor-pointer hover:bg-gray-100 transition"
//         style={{
//           width: "26px",
//           height: "26px",
//           gap: "10px",
//           transform: "rotate(-180deg)",
//           opacity: 1,
//           borderRadius: "5px",
//           padding: "5px",
//           boxShadow: "0 0 2px 2px rgba(40, 170, 225, 0.45)",
//         }}
//       >
//         {isSidebarOpen ? <SidebarCloseIcon /> : <SidebarOpenIcon />}
//       </div>

//       {/* SIDEBAR CONTENT */}
//       <div className="h-full flex flex-col justify-between z-20">
//         {/* HINDALCO LOGO */}
//         <div className="flex justify-center mb-6">
//           <img
//             src={Hindalco}
//             alt="Hindalco logo"
//             className="w-[8vw] h-[8vh] object-contain transition-all duration-300  ease-in-out"
//           />
//         </div>

//         <div className="w-[95%] mx-auto mb-4 border-t border-[#979797]"></div>

//         {/* Nav Links */}
//         <div className="flex-1 space-y-2 text-[#212121] z-20 ">
//           {canViewDashboard && (
//             <SidebarLink
//               to="/dashboard"
//               icon={<DashboardIcon active={isActive("/dashboard")} />}
//               label="Dashboard"
//               isOpen={isSidebarOpen}
//               isActive={isActive("/dashboard")}
//             />
//           )}

//           {/* USER MANAGMENT DROPDOWN */}

//           {canShowUserManagement && (
//             <div
//               className={`${
//                 dropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"
//               } rounded-[6px]`}
//             >
//               <button
//                 onClick={handleUserDropdown}
//                 className="flex items-center justify-between w-full p-3 rounded-lg   transition-all duration-300 ease-in-out
//               {`${
//               dropDownOpen ? 'bg-[#EAF7FD]' : 'bg-transparent'
//             } rounded-[6px]`}
//               "
//               >
//                 <div className="flex items-center gap-3">
//                   <UserManagmentIcon />
//                   {isSidebarOpen && (
//                     <span className="text-[0.95rem] font-semibold whitespace-nowrap ">
//                       User Management
//                     </span>
//                   )}
//                 </div>

//                 {isSidebarOpen && (
//                   <span className="text-[#212121] text-shadow-md ml-2 flex items-center">
//                     {dropDownOpen ? <MenuDownArrow /> : <MenuRightArrow />}
//                   </span>
//                 )}
//               </button>

//               {dropDownOpen && (
//                 <div
//                   className={`relative space-y-1 font-medium items-center overflow-visible transition-all duration-300 ${
//                     isSidebarOpen
//                       ? "ml-3 pl-5 text-[0.9rem]"
//                       : "ml-4 pl-0 text-[0.75rem]"
//                   }`}
//                 >
//                   {/* Corner connector visible in both states */}

//                   <div
//                     className={`absolute transition-all duration-300 ${
//                       isSidebarOpen
//                         ? "-left-[-5px] top-[4px] opacity-100"
//                         : "-left-[4.5px] -top-[1px] opacity-90"
//                     }`}
//                   >
//                     <CornerIcon
//                       itemsCount={userManagementItems.length}
//                       isCollapsed={!isSidebarOpen}
//                     />
//                   </div>

//                   {/* USERS */}

//                   {canReadUser && (
//                     <Link
//                       to="/users"
//                       className={`${sidebarItemBase}
//       ${isActive("/users") ? sidebarItemActive : sidebarItemHover}
//       ${sidebarItemAlignment(isSidebarOpen)}
//     `}
//                       title={!isSidebarOpen ? "Users" : ""}
//                     >
//                       <UserIcon active={isActive("/users")} />
//                       {isSidebarOpen && <span>Users</span>}
//                     </Link>
//                   )}

//                   {/* ROLES */}

//                   {canReadRole && (
//                     <Link
//                       to="/roles"
//                       className={`${sidebarItemBase}
//       ${isActive("/roles") ? sidebarItemActive : sidebarItemHover}
//       ${sidebarItemAlignment(isSidebarOpen)}
//     `}
//                       title={!isSidebarOpen ? "Roles" : ""}
//                     >
//                       <RolesIcon active={isActive("/roles")} />
//                       {isSidebarOpen && <span>Roles</span>}
//                     </Link>
//                   )}

//                   {/* DESIGNATION */}

//                   {canReadDesignation && (
//                     <Link
//                       to="/designation"
//                       className={`${sidebarItemBase}
//                       ${isActive("/designation") ? sidebarItemActive : sidebarItemHover}
//       ${sidebarItemAlignment(isSidebarOpen)}
//     `}
//                       title={!isSidebarOpen ? "Designation" : ""}
//                     >
//                       <DesignationIcon active={isActive("/designation")} />
//                       {isSidebarOpen && <span>Designation</span>}
//                     </Link>
//                   )}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* ANALYTICS  DROPDOWN */}

//           {canViewAnalytics && (
//             <div
//               className={`${
//                 analyticsDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"
//               } rounded-[6px]`}
//             >
//               <button
//                 onClick={handleAnalyticsDropdown}
//                 className="flex items-center justify-between w-full p-3 rounded-lg   transition-all duration-300 ease-in-out
//               {`${
//                analyticsDropDownOpen ? 'bg-[#EAF7FD]' : 'bg-transparent'
//             } rounded-[6px]`}
//               "
//               >
//                 <span className="flex items-center gap-3 text-base font-medium">
//                   <AnalyticsIcon />
//                   {isSidebarOpen && "Analytics"}
//                 </span>
//                 {isSidebarOpen && (
//                   <span className="text-shadow-md text-[#212121]">
//                     {analyticsDropDownOpen ? (
//                       <MenuDownArrow />
//                     ) : (
//                       <MenuRightArrow />
//                     )}
//                   </span>
//                 )}
//               </button>

//               {analyticsDropDownOpen && (
//                 <div
//                   className={`relative space-y-1.5 font-medium overflow-visible transition-all duration-300 ${
//                     isSidebarOpen
//                       ? "ml-3 pl-5 text-[0.9rem]"
//                       : "ml-3 pl-1 text-[0.75rem]"
//                   }`}
//                 >
//                   {/* Corner connector visible in both states */}

//                   <div
//                     className={`absolute transition-all duration-300 ${
//                       isSidebarOpen
//                         ? "-left-[-5px] top-[1px] opacity-100"
//                         : "-left-[4px] -top-[3px] opacity-90"
//                     }`}
//                   >
//                     <CornerIcon
//                       itemsCount={analyticsItems.length}
//                       isCollapsed={!isSidebarOpen}
//                     />
//                   </div>

//                   {/* Rover Initialize */}
//                   <Link
//                     to="/rover-initialize"
//                     className={`flex items-center gap-1 rounded-md p-1 ml-[0.2rem]
//       transition-all duration-300 ease-in-out
//       ${isActive("/rover-initialize") ? sidebarItemActive : sidebarItemHover}
//       ${sidebarItemAlignment(isSidebarOpen)}
//     `}
//                     title={!isSidebarOpen ? "Rover Initialize" : ""}
//                   >
//                     <RoverInitializeIcon
//                       active={isActive("/rover-initialize")}
//                     />
//                     {isSidebarOpen && <span>Rover Initialize</span>}
//                   </Link>

//                   {/* ROVER DATA */}
//                   {viewRoverData && (
//                     <Link
//                       to="/rover-data"
//                       className={`${sidebarItemBase}
//       ${isActive("/rover-data") ? sidebarItemActive : sidebarItemHover}
//       ${sidebarItemAlignment(isSidebarOpen)}
//     `}
//                       title={!isSidebarOpen ? "Rover Data" : ""}
//                     >
//                       <RoverDataIcon active={isActive("/rover-data")} />
//                       {isSidebarOpen && <span>Rover Data</span>}
//                     </Link>
//                   )}

//                   {viewFtaData && (
//                     <Link
//                       to="/fta-data"
//                       className={`${sidebarItemBase}
//       ${isActive("/fta-data") ? sidebarItemActive : sidebarItemHover}
//       ${sidebarItemAlignment(isSidebarOpen)}
//     `}
//                       title={!isSidebarOpen ? "FTA Data" : ""}
//                     >
//                       <FtaDataIcon active={isActive("/fta-data")} />
//                       {isSidebarOpen && <span>FTA Data</span>}
//                     </Link>
//                   )}

//                   {/* STATISTICS */}

//                   {/* <Link
//                     to="/statistics"
//                     className={`${sidebarItemBase}
//     ${
//       isActive("/statistics")
//         ? sidebarItemActive
//         :  sidebarItemHover
//     }
//     ${sidebarItemAlignment(isSidebarOpen)}
//   `}
//                     title={!isSidebarOpen ? "Statistics" : ""}
//                   >
//                     <StatisticsIcon active={isActive("/statistics")} />
//                     {isSidebarOpen && <span>Statistics</span>}
//                   </Link> */}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Manual Date Entry move above Report */}

//           {canViewManualRecords && (
//             <SidebarLink
//               to="/manualEntry-data"
//               icon={
//                 <ManualDataEntryIcon active={isActive("/manualEntry-data")} />
//               }
//               label="Manual Data Entry"
//               isOpen={isSidebarOpen}
//               isActive={isActive("/manualEntry-data")}
//             />
//           )}
//           {/* HEALTH REPORT DROPDOWN */}

//           <div
//             className={`${
//               healthReportDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"
//             } rounded-[6px]`}
//           >
//             {/* Dropdown Button */}
//             <button
//               onClick={handleHealthReportDropdown}
//               className={`flex items-center justify-between w-full p-3 rounded-lg
//       transition-all duration-300 ease-in-out
//       ${healthReportDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"}
//     `}
//             >
//               {/* Left side text + icon */}
//               <div className="flex items-center gap-3">
//                 <HealthReportIcon active={isActive("/health-report")} />

//                 {isSidebarOpen && (
//                   <span className="text-base font-medium whitespace-nowrap">
//                     Report
//                   </span>
//                 )}
//               </div>

//               {/* Right side dropdown icon */}
//               {isSidebarOpen && (
//                 <span className="text-[#212121] ml-2 flex items-center justify-center">
//                   {healthReportDropDownOpen ? (
//                     <MenuDownArrow />
//                   ) : (
//                     <MenuRightArrow />
//                   )}
//                 </span>
//               )}
//             </button>

//             {/* Dropdown content */}
//             {healthReportDropDownOpen && (
//               <div
//                 className={`relative space-y-1.5 font-medium overflow-visible transition-all duration-300 ${
//                   isSidebarOpen
//                     ? "ml-3 pl-5 text-[0.9rem]"
//                     : "ml-4 pl-0 text-[0.75rem]"
//                 }`}
//               >
//                 {/* Connector icon */}

//                 <div
//                   className={`absolute transition-all duration-300 ${
//                     isSidebarOpen
//                       ? "left-[4px] top-1"
//                       : "-left-[10px] -top-[-1px]"
//                   }`}
//                 >
//                   <CornerIcon
//                     itemsCount={healthReportItems.length}
//                     isCollapsed={!isSidebarOpen}
//                   />
//                 </div>

//                 {/* Section Maintenance */}

//                 <Link
//                   to="/section-maintenance"
//                   className={`${sidebarItemBase}
//     ${isActive("/section-maintenance") ? sidebarItemActive : sidebarItemHover}
//     ${sidebarItemAlignment(isSidebarOpen)}
//   `}
//                   title={!isSidebarOpen ? "Section Maintenance" : ""}
//                 >
//                   <SectionMaintenanceIcon
//                     active={isActive("/section-maintenance")}
//                   />
//                   {isSidebarOpen && (
//                     <span className="whitespace-nowrap">
//                       Section Maintenance
//                     </span>
//                   )}
//                 </Link>

//                 {/* ABF Flu Summary */}
//                 {canViewABFSummary && (
//                   <Link
//                     to="/abf-flu"
//                     className={`${sidebarItemBase}
//     ${isActive("/abf-flu") ? sidebarItemActive : sidebarItemHover}
//     ${sidebarItemAlignment(isSidebarOpen)}
//   `}
//                     title={!isSidebarOpen ? "ABF Flu Summary" : ""}
//                   >
//                     <ABFFluIcon active={isActive("/abf-flu")} />
//                     {isSidebarOpen && (
//                       <span className="ml-[-3px]  flex items-center justify-center ">
//                         ABF Flu Summary
//                       </span>
//                     )}
//                   </Link>
//                 )}

//                 {/* Generated Reports */}

//                 {canViewReport && (
//                   <Link
//                     to="/report"
//                     className={`${sidebarItemBase}
//       ${
//         location.pathname.startsWith("/report")
//           ? sidebarItemActive
//           : sidebarItemHover
//       }
//       ${sidebarItemAlignment(isSidebarOpen)}
//     `}
//                     title={!isSidebarOpen ? "Generated Reports" : ""}
//                   >
//                     <GeneratedReportIcon
//                       active={location.pathname.startsWith("/report")}
//                     />
//                     {isSidebarOpen && <span>Generated Reports</span>}
//                   </Link>
//                 )}

//                 {/* Health report Core  */}

//                 <Link
//                   to="/health-report-data"
//                   className={`${sidebarItemBase}
//     ${isActive("/health-report-data") ? sidebarItemActive : sidebarItemHover}
//     ${sidebarItemAlignment(isSidebarOpen)}
//   `}
//                   title={!isSidebarOpen ? "health-report-data" : ""}
//                 >
//                   <HealthReportDataIcon
//                     active={isActive("/health-report-data")}
//                   />
//                   {isSidebarOpen && (
//                     <span className="whitespace-nowrap">Health Report</span>
//                   )}
//                 </Link>
//               </div>
//             )}
//           </div>

//           {/* Scheduler tracker move outside  */}

//           {canViewSeduleTracker && (
//             <SidebarLink
//               to="/schedule-tracker"
//               icon={
//                 <ScheduleTrackerIcon active={isActive("/schedule-tracker")} />
//               }
//               label="Schedule Tracker"
//               isOpen={isSidebarOpen}
//               isActive={isActive("/schedule-tracker")}
//             />
//           )}

//           {/* Anode packet dropdown */}

//           {canViewAnodePackets && (
//             <div
//               className={`${
//                 anodeDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"
//               } rounded-[6px]`}
//             >
//               {/* DROPDOWN BUTTON */}
//               <button
//                 onClick={handleAnodeDropdown}
//                 className={`flex items-center justify-between w-full p-3 rounded-lg
//         transition-all duration-300 ease-in-out
//         ${anodeDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"}`}
//               >
//                 <div className="flex items-center gap-3">
//                   <AnodepacketIcon />

//                   {isSidebarOpen && (
//                     <span className="text-[0.95rem] font-semibold leading-[20px]">
//                       Anode
//                     </span>
//                   )}
//                 </div>

//                 {isSidebarOpen && (
//                   <span className="text-[#212121] ml-2 flex items-center">
//                     {anodeDropDownOpen ? <MenuDownArrow /> : <MenuRightArrow />}
//                   </span>
//                 )}
//               </button>

//               {/* DROPDOWN ITEMS */}
//               {anodeDropDownOpen && (
//                 <div
//                   className={`relative space-y-1 font-medium overflow-visible transition-all duration-300
//           ${isSidebarOpen ? "ml-3 pl-5 text-[0.83rem]" : "ml-4 pl-0 text-[0.75rem]"}`}
//                 >
//                   {/* Connector icon */}
//                   <div
//                     className={`absolute transition-all duration-300
//             ${isSidebarOpen ? "-left-[-5px] top-[0.1px]" : "-left-[4px] -top-[-1px]"}`}
//                   >
//                     <CornerIcon
//                       itemsCount={AnodeItems.length}
//                       isCollapsed={!isSidebarOpen}
//                     />
//                   </div>

//                   {/* ========== Anode Stream ========== */}
//                   <Link
//                     to="/anode-stream"
//                     className={`${sidebarItemBase}
//             ${isActive("/anode-stream") ? sidebarItemActive : sidebarItemHover}
//             ${sidebarItemAlignment(isSidebarOpen)}
//           `}
//                     title={!isSidebarOpen ? "Anode Stream" : ""}
//                   >
//                     <div className="w-[20px] h-[20px] flex items-center justify-center">
//                       <AnodeStreamIcon active={isActive("/anode-stream")} />
//                     </div>

//                     {isSidebarOpen && (
//                       <span className="whitespace-nowrap leading-[20px]">
//                         Anode Stream
//                       </span>
//                     )}
//                   </Link>

//                   {/* ========== Anode Details ========== */}
//                   <Link
//                     to="/anode-details"
//                     className={`${sidebarItemBase}
//             ${isActive("/anode-details") ? sidebarItemActive : sidebarItemHover}
//             ${sidebarItemAlignment(isSidebarOpen)}
//           `}
//                     title={!isSidebarOpen ? "Anode Details" : ""}
//                   >
//                     <div className="w-[20px] h-[20px] flex items-center justify-center">
//                       <AnodeDetailsIcon active={isActive("/anode-details")} />
//                     </div>

//                     {isSidebarOpen && (
//                       <span className="whitespace-nowrap leading-[20px]">
//                         Anode Details
//                       </span>
//                     )}
//                   </Link>

//                   {/* ========== Anode Packets Details ========== */}
//                   <Link
//                     to="/anode-packets"
//                     className={`${sidebarItemBase}
//             ${isActive("/anode-packets") ? sidebarItemActive : sidebarItemHover}
//             ${sidebarItemAlignment(isSidebarOpen)}
//           `}
//                     title={!isSidebarOpen ? "Anode Packets Details" : ""}
//                   >
//                     <div className="w-[20px] h-[20px] flex items-center justify-center">
//                       <AnodePacketDetailIcon
//                         active={isActive("/anode-packets")}
//                       />
//                     </div>

//                     {isSidebarOpen && (
//                       <span className="whitespace-nowrap leading-[20px]">
//                         Anode Packets Details
//                       </span>
//                     )}
//                   </Link>
//                 </div>
//               )}
//             </div>
//           )}

//           {canViewMasterDb && (
//             <SidebarLink
//               to="/masterDb"
//               icon={<MasterDatabaseIcon active={isActive("/masterDb")} />}
//               label="Master Database"
//               isOpen={isSidebarOpen}
//               isActive={isActive("/masterDb")}
//             />
//           )}
//         </div>

//         {/* Logout */}

//         <div className="relative w-[16rem] flex justify-center">
//           <img
//             src={bottom_back}
//             alt="Bottom background"
//             className="h-auto object-contain absolute pointer-events-none transition-all duration-300 ease-in-out"
//             style={{
//               bottom: "-44px",
//               left: "40.5%",
//               width: isSidebarOpen ? "16rem" : "8.5rem",
//               transform: isSidebarOpen
//                 ? "translate(-50%, -6%) scale(1) "
//                 : "translate(-107%, -15%) scale(0.75)",
//               transformOrigin: "center bottom",
//               zIndex: 0,
//             }}
//           />

//           <div
//             className={`absolute bottom-[10px] bg-[#FFFFFF] p-2  flex items-center justify-center gap-2 z-20 rounded-[0.8rem] transition-all duration-300  ease-in-out `}
//             style={{
//               left: isSidebarOpen ? "50%" : "7%",
//               transform: isSidebarOpen
//                 ? "translateX(-70%)"
//                 : "translateX(-40%)",
//             }}
//           >
//             <Link
//               to="/logout"
//               className="flex items-center gap-2 p-2 rounded-[0.8rem] cursor-pointer text-[#DD0000] font-urbanist font-semibold text-[18px] leading-[20px] capitalize z-30 relative hover:opacity-80 transition"
//             >
//               <LogoutIcon />
//               <span
//                 className={`${isSidebarOpen ? "block w-[7rem]" : "hidden"}`}
//               >
//                 Logout
//               </span>
//             </Link>
//           </div>
//         </div>
//       </div>
//       {/* Mobile overlay */}
//       {isSidebarOpen && (
//         <div
//           className="fixed inset-0 bg-[#2DAFE6] bg-opacity-40 z-30 md:hidden"
//           onClick={() => setIsSidebarOpen(false)}
//         />
//       )}
//     </aside>
//   );
// }

// function SidebarLink({ to, icon, label, isOpen, isActive }) {
//   return (
//     <Link
//       to={to}
//       className={`group flex items-center gap-3 px-3.5 py-2 rounded-lg transition-all duration-300 ease-in-out
//         ${
//           isActive
//             ? "text-[#2DAFE6] bg-[#E5F2FD] font-semibold font-urbanist"
//             : "text-[#212121] hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
//         }`}
//     >
//       {icon}
//       {isOpen && (
//         <span
//           className="font-urbanist font-semibold capitalize leading-[1.4] tracking-normal
//            text-[0.85rem] sm:text-[0.9rem] md:text-[0.95rem] lg:text-[1rem]"
//         >
//           {label}
//         </span>
//       )}
//     </Link>
//   );
// }
