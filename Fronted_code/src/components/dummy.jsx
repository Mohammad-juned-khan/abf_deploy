//2-feb-2026


import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ABFFluIcon,
  AnalyticsIcon,
  AnodeDetailsIcon,
  AnodepacketIcon,
  AnodeStreamIcon,
  // CornerIcon,
  DashboardIcon,
  DesignationIcon,
  FtaDataIcon,
  GeneratedReportIcon,
  HealthReportIcon,
  LogoutIcon,
  ManualDataEntryIcon,
  MasterDatabaseIcon,
  MenuDownArrow,
  MenuRightArrow,
  RolesIcon,
  RoverDataIcon,
  ScheduleTrackerIcon,
  SectionMaintenanceIcon,
  SidebarCloseIcon,
  SidebarOpenIcon,
  // StatisticsIcon,
  HealthReportDataIcon,
  UserIcon,
  RoverInitializeIcon,
  AnodePacketDetailIcon,
  UserManagmentIcon,
} from "../assets/icons/SidebarIcons";
import Hindalco from "../assets/images/Hindalco-logo.png";

import bottom_back from "../assets/images/bottom_back.png";
import { usePermission } from "../rbac/usePermission";

import CornerIcon from "../assets/icons/SidebarCornerStructure";

import { sidebarItemActive } from "./SidebarStyle";
import { sidebarItemHover } from "./SidebarStyle";
import { sidebarItemBase } from "./SidebarStyle";
import { sidebarItemAlignment } from "./SidebarStyle";
export default function Sidebar({ isSidebarOpen, setIsSidebarOpen }) {
  // RBAC
  const canViewDashboard = usePermission("view_dashboard");

  const canViewAnalytics = usePermission("view_analytics");

  const canViewMasterDb = usePermission("view_master_data");
  const canViewAnodePackets = usePermission("view_anode_packets");

  const canViewManualRecords = usePermission("view_manual_record");
  const canViewReport = usePermission("view_reports");

  const canViewSeduleTracker = usePermission("view_schedule_tracker");

  // const canGenerateReportModule = usePermission('generate_report_module');

  const canViewUser = usePermission("view_user_details");

  const canReadRole = usePermission("read_role");

  const canReadDesignation = usePermission("read_designation");

  const canReadUser = usePermission("read_user");

  // rover permission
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

  const handleGeneratedReportDropdown = (e) => {
    e.stopPropagation(); //  prevents bubbling
    setGeneratedReportOpen((prev) => !prev);
  };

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
      // Close other dropdowns
      setDropDownOpen(false);
      setAnalyticsDropDownOpen(false);
      setAnodeDropDownOpen(false);
    }
  };

  const handleAnodeDropdown = () => {
    setAnodeDropDownOpen(!anodeDropDownOpen);

    if (!anodeDropDownOpen) {
      // close other dropdowns
      setDropDownOpen(false);
      setAnalyticsDropDownOpen(false);
      setHealthReportDropDown(false);
    }
  };

  const location = useLocation();

  /// ya yhas sa to
  const userManagementRoutes = ["/users", "/roles", "/designation"];
  const analyticsRoutes = ["/rover-data", "/fta-data", "/rover-initialize"];
  const healthReportRoutes = ["/section-maintenance", "/abf-flu", "/report"];
  const anodeRoutes = ["/anode-stream", "/anode-details", "/anode-packets"];

  useEffect(() => {
    const path = location.pathname;

    // USER MANAGEMENT
    setDropDownOpen(userManagementRoutes.some((r) => path.startsWith(r)));

    // ANALYTICS
    setAnalyticsDropDownOpen(analyticsRoutes.some((r) => path.startsWith(r)));

    // HEALTH REPORT
    setHealthReportDropDown(healthReportRoutes.some((r) => path.startsWith(r)));

    // ANODE
    setAnodeDropDownOpen(anodeRoutes.some((r) => path.startsWith(r)));
  }, [location.pathname]);

  // iska upper tak ya drodwon vala close hojaya normal sidebar ko click karna par

  const isActive = (path) => location.pathname === path;

  // Auto collapse sidebar on small screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1100 && isSidebarOpen) setIsSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isSidebarOpen, setIsSidebarOpen]);

  const userManagementItems = [
    canReadUser && { to: "/users", label: "Users" },
    canReadRole && { to: "/roles", label: "Roles" },
    canReadDesignation && { to: "/designation", label: "Designation" },
  ].filter(Boolean);

  const healthReportItems = [
    // canViewManualRecords && {
    //   to: '/manualEntry-data',
    //   label: 'Manual Data Entry',
    // },
    { to: "/section-maintenance", label: "Section Maintenance" },
    canViewABFSummary && { to: "/abf-flu", label: "ABF Flu Summary" },

    // canViewReport && { to: '/generation-report', label: 'Generated Reports' },
    canViewReport && { to: "/report", label: "Generated Reports" },

    { to: "/health-report-data", label: "Health Report Data" },
  ].filter(Boolean);

  const analyticsItems = [
    viewRoverData && { to: "/rover-data", label: "Rover Data" },
    viewFtaData && { to: "/fta-data", label: "FTA Data" },
    // { to: "/statistics", label: "Statistics" },
    { to: "/rover-initialize", label: "Rover Initialize" },
  ].filter(Boolean);

  const generatedReportItems = [
    { to: "/report/dpr", label: "DPR" },
    { to: "/report/mpr", label: "MPR" },
  ];

  // Anode

  const AnodeItems = [
    { to: "/anode-stream", label: "Anode Stream" },
    { to: "/anode-details", label: "Anode Details" },
    { to: "/anode-packets", label: "Anode Packet" },
  ];

  return (
    <aside
      className={`fixed top-2 left-0 ${
        isSidebarOpen ? "w-[16rem]" : "w-[101px]"
      } h-[98vh] w-[9vw] bg-white shadow-lg rounded-[1rem] p-6 flex flex-col gap-[10px] transition-all duration-300 ease-in-out `}
      style={{ marginLeft: "10px", marginRight: "8px", opacity: 1 }}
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
        <div className="flex justify-center mb-6">
          <img
            src={Hindalco}
            alt="Hindalco logo"
            className="w-[8vw] h-[8vh] object-contain transition-all duration-300  ease-in-out"
          />
        </div>

        <div className="w-[95%] mx-auto mb-4 border-t border-[#979797]"></div>

        {/* Nav Links */}
        <div className="flex-1 space-y-2 text-[#212121] z-20 ">
          {canViewDashboard && (
            <SidebarLink
              to="/dashboard"
              icon={<DashboardIcon active={isActive("/dashboard")} />}
              label="Dashboard"
              isOpen={isSidebarOpen}
              isActive={isActive("/dashboard")}
            />
          )}

          {/* USER MANAGMENT DROPDOWN */}

          {canShowUserManagement && (
            <div
              className={`${
                dropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"
              } rounded-[6px]`}
            >
              <button
                onClick={handleUserDropdown}
                className="flex items-center justify-between w-full p-3 rounded-lg   transition-all duration-300 ease-in-out
              {`${
              dropDownOpen ? 'bg-[#EAF7FD]' : 'bg-transparent'
            } rounded-[6px]`}
              "
              >
                <div className="flex items-center gap-3">
                  <UserManagmentIcon />
                  {isSidebarOpen && (
                    <span className="text-[0.95rem] font-semibold whitespace-nowrap ">
                      User Management
                    </span>
                  )}
                </div>

                {isSidebarOpen && (
                  <span className="text-[#212121] text-shadow-md ml-2 flex items-center">
                    {dropDownOpen ? <MenuDownArrow /> : <MenuRightArrow />}
                  </span>
                )}
              </button>

              {dropDownOpen && (
                <div
                  className={`relative space-y-1 font-medium items-center overflow-visible transition-all duration-300 ${
                    isSidebarOpen
                      ? "ml-3 pl-5 text-[0.9rem]"
                      : "ml-4 pl-0 text-[0.75rem]"
                  }`}
                >
                  {/* Corner connector visible in both states */}

                  <div
                    className={`absolute transition-all duration-300 ${
                      isSidebarOpen
                        ? "-left-[-5px] top-[4px] opacity-100"
                        : "-left-[4.5px] -top-[1px] opacity-90"
                    }`}
                  >
                    <CornerIcon
                      itemsCount={userManagementItems.length}
                      isCollapsed={!isSidebarOpen}
                    />
                  </div>

                  {/* USERS */}

                  {canReadUser && (
                    <Link
                      to="/users"
                      className={`${sidebarItemBase} 
      ${isActive("/users") ? sidebarItemActive : sidebarItemHover}
      ${sidebarItemAlignment(isSidebarOpen)}
    `}
                      title={!isSidebarOpen ? "Users" : ""}
                    >
                      <UserIcon active={isActive("/users")} />
                      {isSidebarOpen && <span>Users</span>}
                    </Link>
                  )}

                  {/* ROLES */}

                  {canReadRole && (
                    <Link
                      to="/roles"
                      className={`${sidebarItemBase} 
      ${isActive("/roles") ? sidebarItemActive : sidebarItemHover}
      ${sidebarItemAlignment(isSidebarOpen)}
    `}
                      title={!isSidebarOpen ? "Roles" : ""}
                    >
                      <RolesIcon active={isActive("/roles")} />
                      {isSidebarOpen && <span>Roles</span>}
                    </Link>
                  )}

                  {/* DESIGNATION */}

                  {canReadDesignation && (
                    <Link
                      to="/designation"
                      className={`${sidebarItemBase} 
                      ${isActive("/designation") ? sidebarItemActive : sidebarItemHover}
      ${sidebarItemAlignment(isSidebarOpen)}
    `}
                      title={!isSidebarOpen ? "Designation" : ""}
                    >
                      <DesignationIcon active={isActive("/designation")} />
                      {isSidebarOpen && <span>Designation</span>}
                    </Link>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ANALYTICS  DROPDOWN */}

          {canViewAnalytics && (
            <div
              className={`${
                analyticsDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"
              } rounded-[6px]`}
            >
              <button
                onClick={handleAnalyticsDropdown}
                className="flex items-center justify-between w-full p-3 rounded-lg   transition-all duration-300 ease-in-out
              {`${
               analyticsDropDownOpen ? 'bg-[#EAF7FD]' : 'bg-transparent'
            } rounded-[6px]`}
              "
              >
                <span className="flex items-center gap-3 text-base font-medium">
                  <AnalyticsIcon />
                  {isSidebarOpen && "Analytics"}
                </span>
                {isSidebarOpen && (
                  <span className="text-shadow-md text-[#212121]">
                    {analyticsDropDownOpen ? (
                      <MenuDownArrow />
                    ) : (
                      <MenuRightArrow />
                    )}
                  </span>
                )}
              </button>

              {analyticsDropDownOpen && (
                <div
                  className={`relative space-y-1.5 font-medium overflow-visible transition-all duration-300 ${
                    isSidebarOpen
                      ? "ml-3 pl-5 text-[0.9rem]"
                      : "ml-3 pl-1 text-[0.75rem]"
                  }`}
                >
                  {/* Corner connector visible in both states */}

                  <div
                    className={`absolute transition-all duration-300 ${
                      isSidebarOpen
                        ? "-left-[-5px] top-[1px] opacity-100"
                        : "-left-[4px] -top-[3px] opacity-90"
                    }`}
                  >
                    <CornerIcon
                      itemsCount={analyticsItems.length}
                      isCollapsed={!isSidebarOpen}
                    />
                  </div>

                  {/* Rover Initialize */}
                  <Link
                    to="/rover-initialize"
                    className={`flex items-center gap-1 rounded-md p-1 ml-[0.2rem]
      transition-all duration-300 ease-in-out
      ${isActive("/rover-initialize") ? sidebarItemActive : sidebarItemHover}
      ${sidebarItemAlignment(isSidebarOpen)}
    `}
                    title={!isSidebarOpen ? "Rover Initialize" : ""}
                  >
                    <RoverInitializeIcon
                      active={isActive("/rover-initialize")}
                    />
                    {isSidebarOpen && <span>Rover Initialize</span>}
                  </Link>

                  {/* ROVER DATA */}
                  {viewRoverData && (
                    <Link
                      to="/rover-data"
                      className={`${sidebarItemBase} 
      ${isActive("/rover-data") ? sidebarItemActive : sidebarItemHover}
      ${sidebarItemAlignment(isSidebarOpen)}
    `}
                      title={!isSidebarOpen ? "Rover Data" : ""}
                    >
                      <RoverDataIcon active={isActive("/rover-data")} />
                      {isSidebarOpen && <span>Rover Data</span>}
                    </Link>
                  )}

                  {viewFtaData && (
                    <Link
                      to="/fta-data"
                      className={`${sidebarItemBase} 
      ${isActive("/fta-data") ? sidebarItemActive : sidebarItemHover}
      ${sidebarItemAlignment(isSidebarOpen)}
    `}
                      title={!isSidebarOpen ? "FTA Data" : ""}
                    >
                      <FtaDataIcon active={isActive("/fta-data")} />
                      {isSidebarOpen && <span>FTA Data</span>}
                    </Link>
                  )}

                  {/* STATISTICS */}

                  {/* <Link
                    to="/statistics"
                    className={`${sidebarItemBase} 
    ${
      isActive("/statistics")
        ? sidebarItemActive
        :  sidebarItemHover
    }
    ${sidebarItemAlignment(isSidebarOpen)}
  `}
                    title={!isSidebarOpen ? "Statistics" : ""}
                  >
                    <StatisticsIcon active={isActive("/statistics")} />
                    {isSidebarOpen && <span>Statistics</span>}
                  </Link> */}
                </div>
              )}
            </div>
          )}

          {/* Manual Date Entry move above Report */}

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
          {/* HEALTH REPORT DROPDOWN */}

          <div
            className={`${
              healthReportDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"
            } rounded-[6px]`}
          >
            {/* Dropdown Button */}
            <button
              onClick={handleHealthReportDropdown}
              className={`flex items-center justify-between w-full p-3 rounded-lg 
      transition-all duration-300 ease-in-out
      ${healthReportDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"}
    `}
            >
              {/* Left side text + icon */}
              <div className="flex items-center gap-3">
                <HealthReportIcon active={isActive("/health-report")} />

                {isSidebarOpen && (
                  <span className="text-base font-medium whitespace-nowrap">
                    Report
                  </span>
                )}
              </div>

              {/* Right side dropdown icon */}
              {isSidebarOpen && (
                <span className="text-[#212121] ml-2 flex items-center justify-center">
                  {healthReportDropDownOpen ? (
                    <MenuDownArrow />
                  ) : (
                    <MenuRightArrow />
                  )}
                </span>
              )}
            </button>

            {/* Dropdown content */}
            {healthReportDropDownOpen && (
              <div
                className={`relative space-y-1.5 font-medium overflow-visible transition-all duration-300 ${
                  isSidebarOpen
                    ? "ml-3 pl-5 text-[0.9rem]"
                    : "ml-4 pl-0 text-[0.75rem]"
                }`}
              >
                {/* Connector icon */}

                <div
                  className={`absolute transition-all duration-300 ${
                    isSidebarOpen
                      ? "left-[4px] top-1"
                      : "-left-[10px] -top-[-1px]"
                  }`}
                >
                  <CornerIcon
                    itemsCount={healthReportItems.length}
                    isCollapsed={!isSidebarOpen}
                  />
                </div>

                {/* Section Maintenance */}

                <Link
                  to="/section-maintenance"
                  className={`${sidebarItemBase} 
    ${isActive("/section-maintenance") ? sidebarItemActive : sidebarItemHover}
    ${sidebarItemAlignment(isSidebarOpen)}
  `}
                  title={!isSidebarOpen ? "Section Maintenance" : ""}
                >
                  <SectionMaintenanceIcon
                    active={isActive("/section-maintenance")}
                  />
                  {isSidebarOpen && (
                    <span className="whitespace-nowrap">
                      Section Maintenance
                    </span>
                  )}
                </Link>

                {/* ABF Flu Summary */}
                {canViewABFSummary && (
                  <Link
                    to="/abf-flu"
                    className={`${sidebarItemBase} 
    ${isActive("/abf-flu") ? sidebarItemActive : sidebarItemHover}
    ${sidebarItemAlignment(isSidebarOpen)}
  `}
                    title={!isSidebarOpen ? "ABF Flu Summary" : ""}
                  >
                    <ABFFluIcon active={isActive("/abf-flu")} />
                    {isSidebarOpen && <span>ABF Flu Summary</span>}
                  </Link>
                )}

                {/* Generated Reports */}

                {canViewReport && (
                  <Link
                    to="/report"
                    className={`${sidebarItemBase} 
      ${
        location.pathname.startsWith("/report")
          ? sidebarItemActive
          : sidebarItemHover
      }
      ${sidebarItemAlignment(isSidebarOpen)}
    `}
                    title={!isSidebarOpen ? "Generated Reports" : ""}
                  >
                    <GeneratedReportIcon
                      active={location.pathname.startsWith("/report")}
                    />
                    {isSidebarOpen && <span>Generated Reports</span>}
                  </Link>
                )}

                {/* Health report Core  */}

                <Link
                  to="/health-report-data"
                  className={`${sidebarItemBase} 
    ${isActive("/health-report-data") ? sidebarItemActive : sidebarItemHover}
    ${sidebarItemAlignment(isSidebarOpen)}
  `}
                  title={!isSidebarOpen ? "health-report-data" : ""}
                >
                  <HealthReportDataIcon
                    active={isActive("/health-report-data")}
                  />
                  {isSidebarOpen && (
                    <span className="whitespace-nowrap">Healt Report</span>
                  )}
                </Link>
              </div>
            )}
          </div>

          {/* Scheduler tracker move outside  */}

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

          {/* Anode packet dropdown */}

          {canViewAnodePackets && (
            <div
              className={`${
                anodeDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"
              } rounded-[6px]`}
            >
              {/* DROPDOWN BUTTON */}
              <button
                onClick={handleAnodeDropdown}
                className={`flex items-center justify-between w-full p-3 rounded-lg 
        transition-all duration-300 ease-in-out
        ${anodeDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"}`}
              >
                <div className="flex items-center gap-3">
                  <AnodepacketIcon />

                  {isSidebarOpen && (
                    <span className="text-[0.95rem] font-semibold leading-[20px]">
                      Anode
                    </span>
                  )}
                </div>

                {isSidebarOpen && (
                  <span className="text-[#212121] ml-2 flex items-center">
                    {anodeDropDownOpen ? <MenuDownArrow /> : <MenuRightArrow />}
                  </span>
                )}
              </button>

              {/* DROPDOWN ITEMS */}
              {anodeDropDownOpen && (
                <div
                  className={`relative space-y-1 font-medium overflow-visible transition-all duration-300
          ${isSidebarOpen ? "ml-3 pl-5 text-[0.83rem]" : "ml-4 pl-0 text-[0.75rem]"}`}
                >
                  {/* Connector icon */}
                  <div
                    className={`absolute transition-all duration-300
            ${isSidebarOpen ? "-left-[-5px] top-[0.1px]" : "-left-[4px] -top-[-1px]"}`}
                  >
                    <CornerIcon
                      itemsCount={AnodeItems.length}
                      isCollapsed={!isSidebarOpen}
                    />
                  </div>

                  {/* ========== Anode Stream ========== */}
                  <Link
                    to="/anode-stream"
                    className={`${sidebarItemBase} 
            ${isActive("/anode-stream") ? sidebarItemActive : sidebarItemHover}
            ${sidebarItemAlignment(isSidebarOpen)}
          `}
                    title={!isSidebarOpen ? "Anode Stream" : ""}
                  >
                    <div className="w-[20px] h-[20px] flex items-center justify-center">
                      <AnodeStreamIcon active={isActive("/anode-stream")} />
                    </div>

                    {isSidebarOpen && (
                      <span className="whitespace-nowrap leading-[20px]">
                        Anode Stream
                      </span>
                    )}
                  </Link>

                  {/* ========== Anode Details ========== */}
                  <Link
                    to="/anode-details"
                    className={`${sidebarItemBase} 
            ${isActive("/anode-details") ? sidebarItemActive : sidebarItemHover}
            ${sidebarItemAlignment(isSidebarOpen)}
          `}
                    title={!isSidebarOpen ? "Anode Details" : ""}
                  >
                    <div className="w-[20px] h-[20px] flex items-center justify-center">
                      <AnodeDetailsIcon active={isActive("/anode-details")} />
                    </div>

                    {isSidebarOpen && (
                      <span className="whitespace-nowrap leading-[20px]">
                        Anode Details
                      </span>
                    )}
                  </Link>

                  {/* ========== Anode Packets Details ========== */}
                  <Link
                    to="/anode-packets"
                    className={`${sidebarItemBase} 
            ${isActive("/anode-packets") ? sidebarItemActive : sidebarItemHover}
            ${sidebarItemAlignment(isSidebarOpen)}
          `}
                    title={!isSidebarOpen ? "Anode Packets Details" : ""}
                  >
                    <div className="w-[20px] h-[20px] flex items-center justify-center">
                      <AnodePacketDetailIcon
                        active={isActive("/anode-packets")}
                      />
                    </div>

                    {isSidebarOpen && (
                      <span className="whitespace-nowrap leading-[20px]">
                        Anode Packets Details
                      </span>
                    )}
                  </Link>
                </div>
              )}
            </div>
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

        {/* Logout */}

        <div className="relative w-[16rem] flex justify-center">
          <img
            src={bottom_back}
            alt="Bottom background"
            className="h-auto object-contain absolute pointer-events-none transition-all duration-300 ease-in-out"
            style={{
              bottom: "-44px",
              left: "40.5%",
              width: isSidebarOpen ? "16rem" : "8.5rem",
              transform: isSidebarOpen
                ? "translate(-50%, -6%) scale(1) "
                : "translate(-107%, -15%) scale(0.75)",
              transformOrigin: "center bottom",
              zIndex: 0,
            }}
          />

          <div
            className={`absolute bottom-[10px] bg-[#FFFFFF] p-2  flex items-center justify-center gap-2 z-20 rounded-[0.8rem] transition-all duration-300  ease-in-out `}
            style={{
              left: isSidebarOpen ? "50%" : "7%",
              transform: isSidebarOpen
                ? "translateX(-70%)"
                : "translateX(-40%)",
            }}
          >
            <Link
              to="/logout"
              className="flex items-center gap-2 p-2 rounded-[0.8rem] cursor-pointer text-[#DD0000] font-urbanist font-semibold text-[18px] leading-[20px] capitalize z-30 relative hover:opacity-80 transition"
            >
              <LogoutIcon />
              <span
                className={`${isSidebarOpen ? "block w-[7rem]" : "hidden"}`}
              >
                Logout
              </span>
            </Link>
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

function SidebarLink({ to, icon, label, isOpen, isActive }) {
  return (
    <Link
      to={to}
      className={`group flex items-center gap-3 px-3.5 py-2 rounded-lg transition-all duration-300 ease-in-out
        ${
          isActive
            ? "text-[#2DAFE6] bg-[#E5F2FD] font-semibold font-urbanist"
            : "text-[#212121] hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
        }`}
    >
      {icon}
      {isOpen && (
        <span
          className="font-urbanist font-semibold capitalize leading-[1.4] tracking-normal
           text-[0.85rem] sm:text-[0.9rem] md:text-[0.95rem] lg:text-[1rem]"
        >
          {label}
        </span>
      )}
    </Link>
  );
}



// 24-jan-2026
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
//   UserIcon,
//   RoverInitializeIcon,
//   AnodePacketDetailIcon,
//   UserManagmentIcon,
// } from "../assets/icons/SidebarIcons";
// import Hindalco from "../assets/images/Hindalco-logo.png";

// import bottom_back from "../assets/images/bottom_back.png";
// import { usePermission } from "../rbac/usePermission";

// import CornerIcon from "../assets/icons/SidebarCornerStructure";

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
//     { to: "/abf-flu", label: "ABF Flu Summary" },

//     // canViewReport && { to: '/generation-report', label: 'Generated Reports' },
//     canViewReport && { to: "/report", label: "Generated Reports" },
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
//                       className={`flex items-center gap-2 rounded-md p-2 ml-[0.2rem]
//       transition-all duration-300 ease-in-out
//       ${
//         isActive("/users")
//           ? "bg-[#2DAFE61A] text-[#2DAFE6]"
//           : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
//       }
//       ${isSidebarOpen ? "justify-start" : "justify-center"}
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
//                       className={`flex items-center gap-2 rounded-md p-2
//       transition-all duration-300 ease-in-out
//       ${
//         isActive("/roles")
//           ? "bg-[#2DAFE61A] text-[#2DAFE6]"
//           : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
//       }
//       ${isSidebarOpen ? "justify-start" : "justify-center"}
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
//                       className={`flex items-center gap-2 rounded-md p-2
//       transition-all duration-300 ease-in-out
//       ${
//         isActive("/designation")
//           ? "bg-[#2DAFE61A] text-[#2DAFE6]"
//           : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
//       }
//       ${isSidebarOpen ? "justify-start" : "justify-center"}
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
//                         ? "-left-[-5px] top-[5px] opacity-100"
//                         : "-left-[4px] -top-[-2px] opacity-90"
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
//       ${
//         isActive("/rover-initialize")
//           ? "bg-[#2DAFE61A] text-[#2DAFE6]"
//           : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
//       }
//       ${isSidebarOpen ? "justify-start" : "justify-center"}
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
//                       className={`flex items-center gap-2 rounded-md p-2 ml-[0.2rem]
//       transition-all duration-300 ease-in-out
//       ${
//         isActive("/rover-data")
//           ? "bg-[#2DAFE61A] text-[#2DAFE6]"
//           : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
//       }
//       ${isSidebarOpen ? "justify-start" : "justify-center"}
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
//                       className={`flex items-center gap-2 rounded-md p-2
//       transition-all duration-300 ease-in-out
//       ${
//         isActive("/fta-data")
//           ? "bg-[#2DAFE61A] text-[#2DAFE6]"
//           : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
//       }
//       ${isSidebarOpen ? "justify-start" : "justify-center"}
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
//                     className={`flex items-center gap-2 rounded-md p-2
//     transition-all duration-300 ease-in-out
//     ${
//       isActive("/statistics")
//         ? "bg-[#2DAFE61A] text-[#2DAFE6]"
//         : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
//     }
//     ${isSidebarOpen ? "justify-start" : "justify-center"}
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
//                 className={`relative space-y-2.5 font-medium overflow-visible transition-all duration-300 ${
//                   isSidebarOpen
//                     ? "ml-3 pl-5 text-[0.9rem]"
//                     : "ml-4 pl-0 text-[0.75rem]"
//                 }`}
//               >
//                 {/* Connector icon */}

//                 <div
//                   className={`absolute transition-all duration-300 ${
//                     isSidebarOpen
//                       ? "left-[-4px] top-2"
//                       : "-left-[13px] -top-[-1px]"
//                   }`}
//                 >
//                   {healthReportItems.length > 0 && (
//                     <CornerIcon
//                       itemsCount={healthReportItems.length}
//                       isCollapsed={!isSidebarOpen}
//                       className="absolute left-[10px] top-[-2px]"
//                     />
//                   )}
//                 </div>

//                 {/* Section Maintenance */}

//                 <Link
//                   to="/section-maintenance"
//                   className={`flex items-center gap-1 rounded-md p-1.5 transition-all duration-300 ease-in-out
//     ${
//       isActive("/section-maintenance")
//         ? "bg-[#2DAFE61A] text-[#2DAFE6]"
//         : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
//     }
//     ${isSidebarOpen ? "justify-start" : "justify-center"}
//   `}
//                   title={!isSidebarOpen ? "Section Maintenance" : ""}
//                 >
//                   <SectionMaintenanceIcon
//                     active={isActive("/section-maintenance")}
//                   />
//                   {isSidebarOpen && <span>Section Maintenance</span>}
//                 </Link>

//                 {/* ABF Flu Summary */}
//                 <Link
//                   to="/abf-flu"
//                   className={`flex items-center justify-center gap-[1.7] rounded-md p-2 transition-all duration-300 ease-in-out
//     ${
//       isActive("/abf-flu")
//         ? "bg-[#2DAFE61A] text-[#2DAFE6]"
//         : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
//     }
//     ${isSidebarOpen ? "justify-start" : "justify-center"}
//   `}
//                   title={!isSidebarOpen ? "ABF Flu Summary" : ""}
//                 >
//                   <ABFFluIcon active={isActive("/abf-flu")} />
//                   {isSidebarOpen && <span>ABF Flu Summary</span>}
//                 </Link>

//                 {/* Generated Reports */}

//                 {canViewReport && (
//                   <Link
//                     to="/report"
//                     className={`flex items-center gap-2 rounded-md p-2 transition-all duration-300 ease-in-out
//       ${
//         location.pathname.startsWith("/report")
//           ? "bg-[#2DAFE61A] text-[#2DAFE6]"
//           : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
//       }
//       ${isSidebarOpen ? "justify-start" : "justify-center"}
//     `}
//                     title={!isSidebarOpen ? "Generated Reports" : ""}
//                   >
//                     <GeneratedReportIcon
//                       active={location.pathname.startsWith("/report")}
//                     />
//                     {isSidebarOpen && <span>Generated Reports</span>}
//                   </Link>
//                 )}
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
//                     className={`flex items-center gap-3 rounded-md p-2 ml-[0.2rem]
//             transition-all duration-300
//             ${
//               isActive("/anode-stream")
//                 ? "bg-[#2DAFE61A] text-[#2DAFE6]"
//                 : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
//             }
//             ${isSidebarOpen ? "justify-start" : "justify-center"}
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
//                     className={`flex items-center gap-3 rounded-md p-2
//             transition-all duration-300
//             ${
//               isActive("/anode-details")
//                 ? "bg-[#2DAFE61A] text-[#2DAFE6]"
//                 : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
//             }
//             ${isSidebarOpen ? "justify-start" : "justify-center"}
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
//                     className={`flex items-center gap-3 rounded-md p-2
//             transition-all duration-300
//             ${
//               isActive("/anode-packets")
//                 ? "bg-[#2DAFE61A] text-[#2DAFE6]"
//                 : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
//             }
//             ${isSidebarOpen ? "justify-start" : "justify-center"}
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


// -------------------------------------------------------------------------------------

//    {canViewAnodePackets && (
  //           <div
  //             className={`${
  //               anodeDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"
  //             } rounded-[6px]`}
  //           >
  //             {/* DROPDOWN BUTTON */}
  //             <button
  //               onClick={handleAnodeDropdown}
  //               className={`flex items-center justify-between w-full p-3 rounded-lg 
  //     transition-all duration-300 ease-in-out
  //     ${anodeDropDownOpen ? "bg-[#EAF7FD]" : "bg-transparent"}`}
  //             >
  //               <div className="flex items-center gap-3">
  //                 <AnodepacketIcon
  //                 />

  //                 {isSidebarOpen && (
  //                   <span className="text-[0.95rem] font-semibold whitespace-nowrap">
  //                     Anode
  //                   </span>
  //                 )}
  //               </div>

  //               {isSidebarOpen && (
  //                 <span className="text-[#212121] ml-2 flex items-center">
  //                   {anodeDropDownOpen ? <MenuDownArrow /> : <MenuRightArrow />}
  //                 </span>
  //               )}
  //             </button>

  //             {/* DROPDOWN ITEMS */}

  //             {anodeDropDownOpen && (
  //               <div
  //                 className={`relative space-y-1 font-medium overflow-visible transition-all duration-300 ${
  //                   isSidebarOpen
  //                     ? "ml-3 pl-5 text-[0.83rem]"
  //                     : "ml-4 pl-0 text-[0.75rem]"
  //                 }`}
  //               >
  //                 {/* Connector icon */}
  //                 <div
  //                   className={`absolute transition-all duration-300 ${
  //                     isSidebarOpen
  //                       ? "-left-[-5px] top-[2px] opacity-100"
  //                       : "-left-[4px] -top-[-1px] opacity-90"
  //                   }`}
  //                 >
  //                   <CornerIcon
  //                     itemsCount={AnodeItems.length}
  //                     isCollapsed={!isSidebarOpen}
  //                   />
  //                 </div>

  //                 {/* Anode Stream */}

  //                 <Link
  //                   to="/anode-stream"
  //                   className={`flex items-center gap-2 rounded-md p-2 ml-[0.2rem]
  //   transition-all duration-300 ease-in-out
  //   ${
  //     isActive("/anode-stream")
  //       ? "bg-[#2DAFE61A] text-[#2DAFE6]"
  //       : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
  //   }
  //   ${isSidebarOpen ? "justify-start" : "justify-center"}
  // `}
  //                   title={!isSidebarOpen ? "Anode Stream" : ""}
  //                 >
  //                   <AnodeStreamIcon active={isActive("/anode-stream")} />
  //                   {isSidebarOpen && <span>Anode Stream</span>}
  //                 </Link>

  //                 {/* Anode Details */}

  //                 <Link
  //                   to="/anode-details"
  //                   className={`flex items-center gap-2 rounded-md p-2
  //   transition-all duration-300 ease-in-out
  //   ${
  //     isActive("/anode-details")
  //       ? "bg-[#2DAFE61A] text-[#2DAFE6]"
  //       : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
  //   }
  //   ${isSidebarOpen ? "justify-start" : "justify-center"}
  // `}
  //                   title={!isSidebarOpen ? "Anode Details" : ""}
  //                 >
  //                   <AnodeDetailsIcon active={isActive("/anode-details")} />
  //                   {isSidebarOpen && <span>Anode Details</span>}
  //                 </Link>

  //                 {/* Anode Packets */}

  //                 <Link
  //                   to="/anode-packets"
  //                   className={`flex items-center gap-2 rounded-md p-2
  //   transition-all duration-300 ease-in-out
  //   ${
  //     isActive("/anode-packets")
  //       ? "bg-[#2DAFE61A] text-[#2DAFE6]"
  //       : "hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]"
  //   }
  //   ${isSidebarOpen ? "justify-start" : "justify-center"}
  // `}
  //                   title={!isSidebarOpen ? "Anode Packets" : ""}
  //                 >
  //                   <AnodePacketDetailIcon active={isActive("/anode-packets")} />
  //                   {isSidebarOpen && <span>Anode Packets Details</span>}
  //                 </Link>
  //               </div>
  //             )}
  //           </div>
  //         )}