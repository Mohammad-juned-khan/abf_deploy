// SectionMaintenanceTable.jsx

import { lazy, Suspense } from "react";

import useResponsiveMaxHeight from "../../common/custom/useResponsiveMaxHeight";
const CommonTable = lazy(() => import("../../common/Table/CommonTable"));

function SectionMaintenanceTable({
  data,
  loading,
  globalFilter,
  setGlobalFilter,
}) {
  /* ============================
     COLUMNS
  ============================ */
  const columns = [
    {
      field: "sno",
      headerName: "S.No",
      minWidth: 70,
      flexGrow: 0.3,
    },

    {
      field: "section_no",
      headerName: "Section",
      minWidth: 100,
      flexGrow: 0.5,
      renderCell: (params) => (
        <div className="font-semibold text-[#1b476f] whitespace-nowrap">
          {String(params.row.section_no).padStart(2, "0")}
        </div>
      ),
    },

    {
      field: "last_maintenance_date",
      headerName: "Last Maintenance",
      minWidth: 160,
      flexGrow: 0.8,
      renderCell: (params) => (
        <span className="text-gray-700 whitespace-nowrap">
          {params.row.last_maintenance_date || "—"}
        </span>
      ),
    },

    {
      field: "next_maintenance_date",
      headerName: "Next Due",
      minWidth: 150,
      flexGrow: 0.8,
      renderCell: (params) => (
        <span className="font-medium text-gray-800 whitespace-nowrap">
          {params.row.next_maintenance_date || "—"}
        </span>
      ),
    },

    {
      field: "days_until_next",
      headerName: "Days",
      minWidth: 90,
      flexGrow: 0.5,
      renderCell: (params) => {
        const value = params.row.days_until_next;

        return (
          <span
            className={`font-semibold whitespace-nowrap ${
              value < 0 ? "text-red-500" : "text-yellow-500"
            }`}
          >
            {value}
          </span>
        );
      },
    },

    {
      field: "urgency",
      headerName: "Urgency",
      minWidth: 120,
      flexGrow: 0.6,
      renderCell: (params) => {
        const urgency = params.row.urgency;

        return (
          <span
            className={`
              px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap
              ${
                urgency === "Overdue"
                  ? "bg-red-100 text-red-600"
                  : urgency === "Due Soon"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-green-100 text-green-600"
              }
            `}
          >
            {urgency}
          </span>
        );
      },
    },

    {
      field: "manual_entries_count",
      headerName: "Manual Records",
      minWidth: 140,
      flexGrow: 0.6,
      renderCell: (params) => (
        <span className="font-medium text-gray-700 whitespace-nowrap">
          {params.row.manual_entries_count}
        </span>
      ),
    },

    {
      field: "last_manual_maintenance",
      headerName: "Last Manual Entry",
      minWidth: 170,
      flexGrow: 0.8,
      renderCell: (params) => (
        <span className="text-gray-700 whitespace-nowrap">
          {params.row.last_manual_maintenance || "—"}
        </span>
      ),
    },
  ];

  /* ============================
     ROWS
  ============================ */
  const rows =
    data?.map((item, index) => ({
      id: index + 1,
      sno: index + 1,
      ...item,
    })) || [];
    

  return (
    <Suspense fallback={<div>Loading table...</div>}>
      <CommonTable
        columns={columns}
        rows={rows}
        loading={loading}
        maxHeight="40vh"
        globalFilter={globalFilter}
        onGlobalFilterChange={setGlobalFilter}
      />
    </Suspense>
  );
}

export default SectionMaintenanceTable;
// // SectionMaintenanceTable.jsx

// import { lazy, Suspense } from "react";

// const CommonTable = lazy(() => import("../../common/Table/CommonTable"));

// function SectionMaintenanceTable({
//   data,
//   loading,
//   globalFilter,
//   setGlobalFilter,
// }) {
//   /* ============================
//      COLUMNS
//   ============================ */
//   const columns = [
//     {
//       field: "sno",
//       headerName: "S.No",
//       minWidth: 70,
//       flexGrow: 0.3,
//     },

//     {
//       field: "section_no",
//       headerName: "Section",
//       minWidth: 100,
//       flexGrow: 0.5,
//       renderCell: (params) => (
//         <div className="font-semibold text-[#1b476f] whitespace-nowrap">
//           {String(params.row.section_no).padStart(2, "0")}
//         </div>
//       ),
//     },

//     {
//       field: "last_maintenance_date",
//       headerName: "Last Maintenance",
//       minWidth: 160,
//       flexGrow: 0.8,
//       renderCell: (params) => (
//         <span className="text-gray-700 whitespace-nowrap">
//           {params.row.last_maintenance_date || "—"}
//         </span>
//       ),
//     },

//     {
//       field: "next_maintenance_date",
//       headerName: "Next Due",
//       minWidth: 150,
//       flexGrow: 0.8,
//       renderCell: (params) => (
//         <span className="font-medium text-gray-800 whitespace-nowrap">
//           {params.row.next_maintenance_date || "—"}
//         </span>
//       ),
//     },

//     {
//       field: "days_until_next",
//       headerName: "Days",
//       minWidth: 90,
//       flexGrow: 0.5,
//       renderCell: (params) => {
//         const value = params.row.days_until_next;

//         return (
//           <span
//             className={`font-semibold whitespace-nowrap ${
//               value < 0 ? "text-red-500" : "text-yellow-500"
//             }`}
//           >
//             {value}
//           </span>
//         );
//       },
//     },

//     {
//       field: "urgency",
//       headerName: "Urgency",
//       minWidth: 120,
//       flexGrow: 0.6,
//       renderCell: (params) => {
//         const urgency = params.row.urgency;

//         return (
//           <span
//             className={`
//               px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap
//               ${
//                 urgency === "Overdue"
//                   ? "bg-red-100 text-red-600"
//                   : urgency === "Due Soon"
//                   ? "bg-yellow-100 text-yellow-700"
//                   : "bg-green-100 text-green-600"
//               }
//             `}
//           >
//             {urgency}
//           </span>
//         );
//       },
//     },

//     {
//       field: "manual_entries_count",
//       headerName: "Manual Records",
//       minWidth: 140,
//       flexGrow: 0.6,
//       renderCell: (params) => (
//         <span className="font-medium text-gray-700 whitespace-nowrap">
//           {params.row.manual_entries_count}
//         </span>
//       ),
//     },

//     {
//       field: "last_manual_maintenance",
//       headerName: "Last Manual Entry",
//       minWidth: 170,
//       flexGrow: 0.8,
//       renderCell: (params) => (
//         <span className="text-gray-700 whitespace-nowrap">
//           {params.row.last_manual_maintenance || "—"}
//         </span>
//       ),
//     },
//   ];

//   /* ============================
//      ROWS
//   ============================ */
//   const rows =
//     data?.map((item, index) => ({
//       id: index + 1,
//       sno: index + 1,
//       ...item,
//     })) || [];

//   return (
//     <div className="w-full overflow-x-auto">
//       <Suspense fallback={<div>Loading table...</div>}>
//         <CommonTable
//           columns={columns}
//           rows={rows}
//           loading={loading}
//           maxHeight="45vh"
//           globalFilter={globalFilter}
//           onGlobalFilterChange={setGlobalFilter}
//         />
//       </Suspense>
//     </div>
//   );
// }

// export default SectionMaintenanceTable;
// // SectionMaintenanceTable.jsx

// import { lazy, Suspense } from "react";

// import useResponsiveMaxHeight from "../../common/custom/useResponsiveMaxHeight";

// const CommonTable = lazy(() => import("../../common/Table/CommonTable"));

// function SectionMaintenanceTable({
//   data,
//   loading,
//   globalFilter,
//   setGlobalFilter,
// }) {
//   /* ============================
//      COLUMNS
//   ============================ */
//   const columns = [
//     {
//       field: "sno",
//       headerName: "S.No",
//       minWidth: 70,
//       flexGrow: 0.3,
//     },

//     {
//       field: "section_no",
//       headerName: "Section",
//       minWidth: 110,
//       flexGrow: 0.5,
//       renderCell: (params) => (
//         <div className="font-semibold text-[#1b476f]">
//           {String(params.row.section_no).padStart(2, "0")}
//         </div>
//       ),
//     },

//     {
//       field: "last_maintenance_date",
//       headerName: "Last Maintenance",
//       minWidth: 170,
//       flexGrow: 0.8,
//       renderCell: (params) => (
//         <span className="text-gray-700">
//           {params.row.last_maintenance_date || "—"}
//         </span>
//       ),
//     },

//     {
//       field: "next_maintenance_date",
//       headerName: "Next Due",
//       minWidth: 160,
//       flexGrow: 0.8,
//       renderCell: (params) => (
//         <span className="font-medium text-gray-800">
//           {params.row.next_maintenance_date || "—"}
//         </span>
//       ),
//     },

//     {
//       field: "days_until_next",
//       headerName: "Days",
//       minWidth: 100,
//       flexGrow: 0.5,
//       renderCell: (params) => {
//         const value = params.row.days_until_next;

//         return (
//           <span
//             className={`font-semibold ${
//               value < 0 ? "text-red-500" : "text-yellow-500"
//             }`}
//           >
//             {value}
//           </span>
//         );
//       },
//     },

//     {
//       field: "urgency",
//       headerName: "Urgency",
//       minWidth: 130,
//       flexGrow: 0.6,
//       renderCell: (params) => {
//         const urgency = params.row.urgency;

//         return (
//           <span
//             className={`
//               px-3 py-1 rounded-full text-xs font-semibold
//               ${
//                 urgency === "Overdue"
//                   ? "bg-red-100 text-red-600"
//                   : urgency === "Due Soon"
//                     ? "bg-yellow-100 text-yellow-700"
//                     : "bg-green-100 text-green-600"
//               }
//             `}
//           >
//             {urgency}
//           </span>
//         );
//       },
//     },

//     {
//       field: "manual_entries_count",
//       headerName: "Manual Records",
//       minWidth: 150,
//       flexGrow: 0.6,
//       renderCell: (params) => (
//         <span className="font-medium text-gray-700">
//           {params.row.manual_entries_count}
//         </span>
//       ),
//     },

//     {
//       field: "last_manual_maintenance",
//       headerName: "Last Manual Entry",
//       minWidth: 180,
//       flexGrow: 0.8,
//       renderCell: (params) => (
//         <span className="text-gray-700">
//           {params.row.last_manual_maintenance || "—"}
//         </span>
//       ),
//     },
//   ];

//   /* ============================
//      ROWS
//   ============================ */
//   const rows =
//     data?.map((item, index) => ({
//       id: index + 1,
//       sno: index + 1,
//       ...item,
//     })) || [];

//   /* ============================
//      RESPONSIVE HEIGHT
//   ============================ */
//   const maxHeight = useResponsiveMaxHeight();

//   return (
//     <div className="">
//       <Suspense fallback={<div>Loading table...</div>}>
//         <CommonTable
//           columns={columns}
//           rows={rows}
//           loading={loading}
//           maxHeight="45vh"
//           globalFilter={globalFilter}
//           onGlobalFilterChange={setGlobalFilter}
//         />
//       </Suspense>
//     </div>
//   );
// }

// export default SectionMaintenanceTable;

// // SectionMaintenanceTable.jsx

// import React from "react";

// import CommonTable from "../../common/Table/CommonTable";
// import useResponsiveMaxHeight from "../../common/custom/useResponsiveMaxHeight";

// function SectionMaintenanceTable({
//   data,
//   loading,
//   globalFilter,
//   setGlobalFilter,
// }) {
//   /* ============================
//      COLUMNS
//   ============================ */
//   const columns = [
//     {
//       field: "sno",
//       headerName: "S.No",
//       minWidth: 80,
//       flexGrow: 0.3,
//     },

//     {
//       field: "section_no",
//       headerName: "Section",
//       minWidth: 100,
//       flexGrow: 0.5,
//       renderCell: (params) => (
//         <span className="font-semibold">
//           {String(params.row.section_no).padStart(2, "0")}
//         </span>
//       ),
//     },

//     {
//       field: "last_maintenance_date",
//       headerName: "Last Maintenance",
//       minWidth: 170,
//       flexGrow: 0.8,
//     },

//     {
//       field: "next_maintenance_date",
//       headerName: "Next Due",
//       minWidth: 170,
//       flexGrow: 0.8,
//     },

//     {
//       field: "days_until_next",
//       headerName: "Days",
//       minWidth: 100,
//       flexGrow: 0.5,
//       renderCell: (params) => (
//         <span
//           className={
//             params.row.days_until_next < 0
//               ? "text-red-500 font-semibold"
//               : "text-yellow-400 font-semibold"
//           }
//         >
//           {params.row.days_until_next}
//         </span>
//       ),
//     },

//     {
//       field: "urgency",
//       headerName: "Urgency",
//       minWidth: 140,
//       flexGrow: 0.7,
//       renderCell: (params) => (
//         <span
//           className="
//             px-3 py-1
//             rounded-full
//             text-xs
//             font-semibold
//             bg-red-100
//             text-red-600
//           "
//         >
//           {params.row.urgency}
//         </span>
//       ),
//     },

//     {
//       field: "manual_entries_count",
//       headerName: "Manual Records",
//       minWidth: 150,
//       flexGrow: 0.7,
//     },

//     {
//       field: "last_manual_maintenance",
//       headerName: "Last Manual Entry",
//       minWidth: 180,
//       flexGrow: 0.8,
//       renderCell: (params) =>
//         params.row.last_manual_maintenance || "-",
//     },
//   ];

//   /* ============================
//      ROWS
//   ============================ */
//   const rows =
//     data?.map((item, index) => ({
//       id: index + 1,
//       sno: index + 1,
//       ...item,
//     })) || [];

//   const maxHeight = useResponsiveMaxHeight();

//   return (
//     <div className="w-full">
//       <CommonTable
//         columns={columns}
//         rows={rows}
//         loading={loading}
//         maxHeight={maxHeight}
//         globalFilter={globalFilter}
//         onGlobalFilterChange={setGlobalFilter}
//       />
//     </div>
//   );
// }

// export default SectionMaintenanceTable;