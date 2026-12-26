// SectionMaintenancePage.jsx

import React, { useEffect, useState } from "react";

import PageHeader from "../../components/PageHeader";
import ShiftInfo from "../../components/ShiftInfo";
import TableSearch from "../../common/Table/TableSearch";

import SectionMaintenanceTable from "./SectionMaintenanceTable";

import { MANUAL_DATA_ENTRY } from "../../api/endpoints";
import axiosInstance from "../../api/axiosInstance";

function SectionMaintenancePage({ isSidebarOpen }) {
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);

  const [globalFilter, setGlobalFilter] = useState("");

  const sidebarWidthOpen = "5rem";
  const sidebarWidthClosed = "1rem";

  /* ============================
     FETCH REPORT
  ============================ */
  const fetchReport = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get(
        MANUAL_DATA_ENTRY.GET_SECTION_MAINTENANCE_REPORT,
      );

      setReportData(response.data);
    } catch (error) {
      console.error("Error fetching maintenance report", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const summary = reportData?.summary || {};
  const top10 = reportData?.top10 || [];

  return (
    <div
      className="
        relative flex flex-col
        transition-all duration-300 ease-in-out
        font-urbanist
        w-full
        max-w-[1900px]
        mx-auto
        px-3 sm:px-4 md:px-6 lg:px-8
        pt-3 md:pt-4
        pb-5
        space-y-4
      "
      style={{
        height: "100vh",
        overflowY: "auto",
        marginLeft: isSidebarOpen
          ? sidebarWidthOpen
          : sidebarWidthClosed,
      }}
    >
      {/* ===== PAGE HEADER ===== */}
      <PageHeader
        mainTitle="Analytics"
        subTitle="Section Maintenance"
      />

      {/* ===== SHIFT INFO ===== */}
      <ShiftInfo />

      {/* ===== PAGE TITLE ===== */}
      <div className="mt-1">
        <h1
          className="
            text-xl sm:text-2xl lg:text-3xl
            font-bold
            text-[#1b476f]
          "
        >
          Section Maintenance
        </h1>

        <p
          className="
            text-xs sm:text-sm md:text-base
            text-gray-500
            mt-1
          "
        >
          Scheduled maintenance tracking for all furnace sections
        </p>
      </div>

      {/* ===== SUMMARY CARDS ===== */}
      <div
        className="
          grid
          grid-cols-1
          sm:grid-cols-2
          xl:grid-cols-4
          gap-3 md:gap-4
        "
      >
        {/* CARD */}
        {[
          {
            title: "Total Sections",
            value: summary.total_sections || 0,
            color: "text-[#1b476f]",
            subtitle: "in schedule tracker",
          },
          {
            title: "Overdue",
            value: summary.overdue || 0,
            color: "text-red-500",
            subtitle: "past next due date",
          },
          {
            title: "Due This Week",
            value: summary.due_this_week || 0,
            color: "text-yellow-500",
            subtitle: "within 7 days",
          },
          {
            title: "Cycle Interval",
            value: summary.cycle_days || 0,
            color: "text-[#1b476f]",
            subtitle: "days per cycle",
          },
        ].map((card, index) => (
          <div
            key={index}
            className="
              bg-white
              border border-gray-200
              rounded-xl md:rounded-2xl
              p-3 sm:p-4 md:p-5
              shadow-sm
              min-h-[120px]
              flex flex-col justify-center
              transition-all duration-300
            "
          >
            <p className="text-xs sm:text-sm text-gray-500">
              {card.title}
            </p>

            <h2
              className={`
                text-2xl sm:text-3xl md:text-4xl
                font-bold
                mt-2
                ${card.color}
              `}
            >
              {card.value}
            </h2>

            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              {card.subtitle}
            </p>
          </div>
        ))}
      </div>

      {/* ===== TABLE SECTION ===== */}
      <div
        className="
          bg-white
          border border-gray-200
          rounded-xl md:rounded-2xl
          p-3 sm:p-4 md:p-5
          shadow-sm
          flex flex-col
          overflow-hidden
        "
      >
        {/* ===== HEADER ===== */}
        <div
          className="
            flex flex-col lg:flex-row
            lg:items-center
            lg:justify-between
            gap-3 md:gap-4
            mb-4 md:mb-5
          "
        >
          <div>
            <h2
              className="
                text-base sm:text-lg md:text-xl
                font-semibold
                text-[#1b476f]
              "
            >
              Upcoming Maintenance Schedule
            </h2>
          </div>

          <div className="w-full lg:w-[320px]">
            <TableSearch
              value={globalFilter}
              onChange={setGlobalFilter}
              placeholder="Search..."
            />
          </div>
        </div>

        {/* ===== TABLE ===== */}
        <div className="w-full mt-3 overflow-x-auto">
          <SectionMaintenanceTable
            data={top10}
            loading={loading}
            globalFilter={globalFilter}
            setGlobalFilter={setGlobalFilter}
          />
        </div>
      </div>
    </div>
  );
}

export default SectionMaintenancePage;
// // SectionMaintenancePage.jsx

// import React, { useEffect, useState } from "react";

// import PageHeader from "../../components/PageHeader";
// import ShiftInfo from "../../components/ShiftInfo";
// import TableSearch from "../../common/Table/TableSearch";

// import SectionMaintenanceTable from "./SectionMaintenanceTable";

// import { MANUAL_DATA_ENTRY } from "../../api/endpoints";

// import axiosInstance from "../../api/axiosInstance";

// export default function SectionMaintenancePage({ isSidebarOpen }) {
//   const [loading, setLoading] = useState(false);
//   const [reportData, setReportData] = useState(null);

//   const [globalFilter, setGlobalFilter] = useState("");

//   const sidebarWidthOpen = "5rem";
//   const sidebarWidthClosed = "1rem";

//   /* ============================
//      FETCH REPORT
//   ============================ */
//   const fetchReport = async () => {
//     try {
//       setLoading(true);

//       const response = await axiosInstance.get(
//         MANUAL_DATA_ENTRY.GET_SECTION_MAINTENANCE_REPORT,
//       );

//       setReportData(response.data);
//     } catch (error) {
//       console.error("Error fetching maintenance report", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchReport();
//   }, []);

//   const summary = reportData?.summary || {};
//   const top10 = reportData?.top10 || [];

//   return (
//     <div
//       className="
//         relative flex flex-col
//         transition-all duration-300 ease-in-out
//         overflow-y-auto
//         font-urbanist
//         w-full max-w-[1900px]
//         mx-auto
//         px-4 md:px-6 lg:px-8
//         pt-4 md:pt-4
//         space-y-4
      
//       "
//       style={{
//         minHeight: "100vh",
//         marginLeft: isSidebarOpen
//           ? sidebarWidthOpen
//           : sidebarWidthClosed,
//       }}
//     >
//       {/* ===== PAGE HEADER ===== */}
//       <PageHeader
//         mainTitle="Analytics"
//         subTitle="Section Maintenance"
//       />

//       {/* ===== SHIFT INFO ===== */}
//       <ShiftInfo />

//       {/* ===== PAGE TITLE ===== */}
//       <div className="mt-2">
//         <h1 className="text-2xl font-bold text-[#1b476f]">
//           Section Maintenance
//         </h1>

//         <p className="text-gray-500 mt-1">
//           Scheduled maintenance tracking for all furnace sections
//         </p>
//       </div>

//       {/* ===== SUMMARY CARDS ===== */}
//       <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
//         {/* TOTAL */}
//         <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
//           <p className="text-sm text-gray-500">
//             Total Sections
//           </p>

//           <h2 className="text-3xl font-bold mt-2 text-[#1b476f]">
//             {summary.total_sections || 0}
//           </h2>

//           <p className="text-sm text-gray-400 mt-1">
//             in schedule tracker
//           </p>
//         </div>

//         {/* OVERDUE */}
//         <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
//           <p className="text-sm text-gray-500">
//             Overdue
//           </p>

//           <h2 className="text-3xl font-bold mt-2 text-red-500">
//             {summary.overdue || 0}
//           </h2>

//           <p className="text-sm text-gray-400 mt-1">
//             past next due date
//           </p>
//         </div>

//         {/* DUE THIS WEEK */}
//         <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
//           <p className="text-sm text-gray-500">
//             Due This Week
//           </p>

//           <h2 className="text-3xl font-bold mt-2 text-yellow-500">
//             {summary.due_this_week || 0}
//           </h2>

//           <p className="text-sm text-gray-400 mt-1">
//             within 7 days
//           </p>
//         </div>

//         {/* CYCLE */}
//         <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
//           <p className="text-sm text-gray-500">
//             Cycle Interval
//           </p>

//           <h2 className="text-3xl font-bold mt-2 text-[#1b476f]">
//             {summary.cycle_days || 0}
//           </h2>

//           <p className="text-sm text-gray-400 mt-1">
//             days per cycle
//           </p>
//         </div>
//       </div>



//       {/* ===== TABLE SECTION ===== */}
//       <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
//         {/* ===== SEARCH ===== */}
//         <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-5">
//           <div>
//             <h2 className="text-lg font-semibold text-[#1b476f]">
//               Upcoming Maintenance Schedule
//             </h2>
//           </div>

//           <div className="w-full md:w-[300px]">
//             <TableSearch
//               value={globalFilter}
//               onChange={setGlobalFilter}
//               placeholder="Search..."
//             />
//           </div>
//         </div>

//         {/* ===== TABLE ===== */}
//         {/* <div className="w-full overflow-x-auto overflow-y-visible rounded-xl"> */}
//           <SectionMaintenanceTable
//             data={top10}
//             loading={loading}
//             globalFilter={globalFilter}
//             setGlobalFilter={setGlobalFilter}
//           />
//         {/* </div> */}
//       </div>
//     </div>
//   );
// }
// // SectionMaintenancePage.jsx

// import React, { useEffect, useState } from "react";
// import axios from "axios";

// import PageHeader from "../../components/PageHeader";
// import ShiftInfo from "../../components/ShiftInfo";
// import TableSearch from "../../common/Table/TableSearch";

// import SectionMaintenanceTable from "./SectionMaintenanceTable";


// import { MANUAL_DATA_ENTRY }  from "../../api/endpoints";

// import axiosInstance from '../../api/axiosInstance';

// export default function SectionMaintenancePage({ isSidebarOpen }) {
//   const [loading, setLoading] = useState(false);
//   const [reportData, setReportData] = useState(null);

//   const [globalFilter, setGlobalFilter] = useState("");

//   const sidebarWidthOpen = "5rem";
//   const sidebarWidthClosed = "1rem";

//   /* ============================
//      FETCH REPORT
//   ============================ */
//   const fetchReport = async () => {
//     try {
//       setLoading(true);

//       const response = await axiosInstance.get(
//         MANUAL_DATA_ENTRY.GET_SECTION_MAINTENANCE_REPORT,
//       );

//       setReportData(response.data);
//     } catch (error) {
//       console.error("Error fetching maintenance report", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchReport();
//   }, []);

//   const summary = reportData?.summary || {};
//   const top10 = reportData?.top10 || [];

//   return (
//     <div
//       className="relative flex flex-col transition-all duration-300 font-urbanist bg-white min-h-screen text-white"
//       style={{
//         width: isSidebarOpen
//           ? `calc(100% - ${sidebarWidthOpen})`
//           : `calc(100% - ${sidebarWidthClosed})`,
//         marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
//         padding: "1.2rem 1.5rem",
//       }}
//     >
//       {/* HEADER */}
//       <PageHeader
//         mainTitle="Analytics"
//         subTitle="Section Maintenance"
//       />

//       {/* SHIFT INFO */}
//       <ShiftInfo />

//       {/* PAGE TITLE */}
//       <div className="mt-6 mb-6">
//         <h1 className="text-2xl font-bold text-white">
//           Section maintenance
//         </h1>

//         <p className="text-gray-400 mt-1">
//           Scheduled maintenance tracking for all furnace sections
//         </p>
//       </div>

//       {/* SUMMARY CARDS */}
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
//         {/* TOTAL */}
//         <div className="bg-[#1a1c23] border border-[#2b2d35] rounded-2xl p-5">
//           <p className="text-sm text-gray-400">Total sections</p>

//           <h2 className="text-3xl font-bold mt-2 text-white">
//             {summary.total_sections || 0}
//           </h2>

//           <p className="text-sm text-gray-500 mt-1">
//             in schedule tracker
//           </p>
//         </div>

//         {/* OVERDUE */}
//         <div className="bg-[#1a1c23] border border-[#2b2d35] rounded-2xl p-5">
//           <p className="text-sm text-gray-400">Overdue</p>

//           <h2 className="text-3xl font-bold mt-2 text-red-500">
//             {summary.overdue || 0}
//           </h2>

//           <p className="text-sm text-gray-500 mt-1">
//             past next due date
//           </p>
//         </div>

//         {/* DUE THIS WEEK */}
//         <div className="bg-[#1a1c23] border border-[#2b2d35] rounded-2xl p-5">
//           <p className="text-sm text-gray-400">Due this week</p>

//           <h2 className="text-3xl font-bold mt-2 text-yellow-400">
//             {summary.due_this_week || 0}
//           </h2>

//           <p className="text-sm text-gray-500 mt-1">
//             within 7 days
//           </p>
//         </div>

//         {/* CYCLE */}
//         <div className="bg-[#1a1c23] border border-[#2b2d35] rounded-2xl p-5">
//           <p className="text-sm text-gray-400">Cycle interval</p>

//           <h2 className="text-3xl font-bold mt-2 text-white">
//             {summary.cycle_days || 0}
//           </h2>

//           <p className="text-sm text-gray-500 mt-1">
//             days per cycle
//           </p>
//         </div>
//       </div>

//       {/* TOP OVERDUE */}
//       {/* <div className="bg-[#1a1c23] border border-[#2b2d35] rounded-2xl p-5 mb-6">
//         <div className="flex items-center justify-between mb-5">
//           <h2 className="text-lg font-semibold text-white">
//             Top 10 sections — most overdue
//           </h2>

//           <span className="text-sm text-gray-400">
//             As of {reportData?.as_of}
//           </span>
//         </div>

//         <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
//           {top10.slice(0, 5).map((item, index) => (
//             <div
//               key={index}
//               className="
//                 rounded-2xl
//                 border border-red-500/60
//                 bg-[#16181f]
//                 p-4
//               "
//             >
//               <p className="text-sm text-gray-400">Section</p>

//               <h3 className="text-4xl font-bold mt-1">
//                 {String(item.section_no).padStart(2, "0")}
//               </h3>

//               <div className="border-t border-[#2b2d35] my-3"></div>

//               <div className="space-y-2 text-sm">
//                 <div>
//                   <p className="text-gray-400">Last done</p>

//                   <p className="text-white font-medium">
//                     {item.last_maintenance_date}
//                   </p>
//                 </div>

//                 <div>
//                   <p className="text-gray-400">Next due</p>

//                   <p className="text-white font-medium">
//                     {item.next_maintenance_date}
//                   </p>
//                 </div>

//                 <p className="text-red-500 font-medium">
//                   {Math.abs(item.days_until_next)} days overdue
//                 </p>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div> */}

//       {/* TABLE SECTION */}
//       <div className="bg-[#1a1c23] border border-[#2b2d35] rounded-2xl p-5">
//         {/* TOP BAR */}
//         <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-5">
//           <div>
//             <h2 className="text-lg font-semibold text-white">
//               Upcoming maintenance schedule
//             </h2>
//           </div>

//           <div className="w-full md:w-[300px]">
//             <TableSearch
//               value={globalFilter}
//               onChange={setGlobalFilter}
//               placeholder="Search..."
//             />
//           </div>
//         </div>

//         {/* TABLE */}
//         <div className="w-full flex-1 overflow-hidden max-h-[68vh] rounded-[12px] mt-[1%]">

//         <SectionMaintenanceTable
//           data={top10}
//           loading={loading}
//           globalFilter={globalFilter}
//           setGlobalFilter={setGlobalFilter}
//         />
//         </div>
//       </div>
//     </div>
//   );
// }