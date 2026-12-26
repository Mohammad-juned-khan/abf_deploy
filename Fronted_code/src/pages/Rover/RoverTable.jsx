import { useState } from "react";
import { RxCross2 } from "react-icons/rx";
import { useDispatch } from "react-redux";

import CommonTable from "../../common/Table/CommonTable";
import TableSearch from "../../common/Table/TableSearch";
import CustomButton from "../../common/custom/CustomButton";

import {
  createRoverMaintenanceInstant,
  createRoverMaintenanceResolved,
  createRoverMaintenanceSchedule,
  fetchRoverData,
} from "../../features/rover/roverSlice";

import RoverRealTimeMaintenanceModal from "./RoverRealTimeMaintenanceModal";
import RoverScheduleMaintenanceModal from "./RoverScheduleMaintenanceModal";
import ResolvedRoverMaintenanceModal from "./ResolvedRoverMaintenanceModal";

const BASE_URL = import.meta.env.VITE_BASE_URL;

function RoverTable({ data = [], viewType }) {
  const dispatch = useDispatch();

  const [zoomItem, setZoomItem] = useState(null);
  const [globalFilter, setGlobalFilter] = useState("");

  // ===== ACTION STATES =====
  const [selectedDefect, setSelectedDefect] = useState(null);

  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [showInstant, setShowInstant] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [showResolvedModal, setShowResolvedModal] = useState(false);

  // ===== FORM STATES =====
  const [scheduleDate, setScheduleDate] = useState("");
  const [comment, setComment] = useState("");
  const [resolveRemarks, setResolveRemarks] = useState("");

  /* ================= RESET ================= */

  const resetAll = () => {
    setShowMaintenanceModal(false);
    setShowInstant(false);
    setShowSchedule(false);
    setShowResolvedModal(false);
    setSelectedDefect(null);
    setScheduleDate("");
    setComment("");
    setResolveRemarks("");
  };

  /* ================= API HANDLERS ================= */

  const handleInstantMaintenance = async () => {
    await dispatch(
      createRoverMaintenanceInstant({
        defect_id: selectedDefect.defect_id,
        data: { reason: comment },
      }),
    ).unwrap();

    dispatch(fetchRoverData());
    resetAll();
  };

  const handleScheduleMaintenance = async () => {
    await dispatch(
      createRoverMaintenanceSchedule({
        defect_id: selectedDefect.defect_id,
        data: {
          maintenance_date: scheduleDate,
          reason: comment || "Scheduled maintenance",
        },
      }),
    ).unwrap();

    dispatch(fetchRoverData());
    resetAll();
  };

  const handleResolveMaintenance = async () => {
    await dispatch(
      createRoverMaintenanceResolved({
        defect_id: selectedDefect.defect_id,
        data: {
          post_maintenance_status: "Resolved",
          remarks: resolveRemarks,
        },
      }),
    ).unwrap();

    dispatch(fetchRoverData());
    resetAll();
  };

  /* ================= TABLE COLUMNS ================= */

  const columns = [
    {
      field: "raw_image_path",
      headerName: "Image",
      minWidth: 100,
      renderCell: (params) => (
        <img
          src={`${BASE_URL}${params.row.raw_image_path}`}
          alt="rover"
          onClick={() => setZoomItem(params.row)}
          className="w-14 h-14 object-cover rounded-lg shadow-sm border cursor-pointer"
        />
      ),
    },
    {
      field: "section_id",
      headerName: "Section ID",
      minWidth: 120,
      flexGrow: 0.3,
    },
    {
      field: "defect_id",
      headerName: "Defect ID",
      minWidth: 100,
      flexGrow: 0.5,
    },
    {
      field: "pit_id",
      headerName: "Pit/Pid ID",
      minWidth: 100,
      flexGrow: 0.5,
    },
    {
      field: "defect_category",
      headerName: "Defect Category",
      minWidth: 130,
      flexGrow: 0.6,
    },
    {
      field: "defect_type",
      headerName: "Defect Area",
      minWidth: 150,
      flexGrow: 0.8,
    },
    {
      field: "description",
      headerName: "Description",
      minWidth: 250,
      flexGrow: 1.2,
    },
    {
      field: "inspection_datetime",
      headerName: "Date of Capture",
      minWidth: 160,
      flexGrow: 0.7,
      renderCell: (params) =>
        params.row.inspection_datetime
          ? new Date(params.row.inspection_datetime).toLocaleDateString("en-GB")
          : "--",
    },

    { field: "status", headerName: "Status", minWidth: 140 },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 230,
      sortable: false,
      renderCell: (params) => {
        const row = params.row;

        if (viewType === "before") {
          return (
            <CustomButton
              className="h-[36px] px-4 bg-[#27A5CC] text-xs"
              onClick={() => {
                setSelectedDefect(row);
                setShowMaintenanceModal(true);
              }}
            >
              Mark For Maintenance
            </CustomButton>
          );
        }

        if (viewType === "after" && row.status?.toLowerCase() !== "resolved") {
          return (
            <CustomButton
              className="h-[36px] px-4 bg-green-600 text-xs"
              onClick={() => {
                setSelectedDefect(row);
                setShowResolvedModal(true);
              }}
            >
              Resolve Maintenance
            </CustomButton>
          );
        }

        return "--";
      },
    },
  ];

  const rows = data.map((d, i) => ({ id: d.defect_id || i, ...d }));

  return (
    <>
      {/* SEARCH */}
      <div className="mb-2">
        <TableSearch
          value={globalFilter}
          onChange={setGlobalFilter}
          placeholder="Search..."
        />
      </div>

      {/* TABLE */}
      <CommonTable
        columns={columns}
        rows={rows}
        maxHeight="60vh"
        globalFilter={globalFilter}
        onGlobalFilterChange={setGlobalFilter}
      />

      {/* ================= MAINTENANCE TYPE MODAL ================= */}
      {showMaintenanceModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30 z-50">
          <div className="bg-white rounded-[12px] w-full max-w-sm shadow-lg">
            <div className="flex justify-between items-center bg-[#EBF5FA] px-5 py-3">
              <h2 className="text-lg font-semibold">Select Maintenance Type</h2>
              <button onClick={resetAll} className="cursor-pointer">
                ✕
              </button>
            </div>

            <div className="p-5 flex flex-col gap-3">
              <CustomButton
                className="w-full h-[44px] bg-[#27A5CC]"
                onClick={() => {
                  setShowInstant(true);
                  setShowMaintenanceModal(false);
                }}
              >
                Real-Time Maintenance
              </CustomButton>

              <CustomButton
                className="w-full h-[44px] bg-white border border-[#27A5CC] !text-[#27A5CC]"
                onClick={() => {
                  setShowSchedule(true);
                  setShowMaintenanceModal(false);
                }}
              >
                Schedule Maintenance
              </CustomButton>
            </div>
          </div>
        </div>
      )}

      {/* ================= REAL-TIME ================= */}
      {showInstant && (
        <RoverRealTimeMaintenanceModal
          isOpen
          comment={comment}
          setComment={setComment}
          onSubmit={handleInstantMaintenance}
          onClose={resetAll}
        />
      )}

      {/* ================= SCHEDULE ================= */}
      {showSchedule && (
        <RoverScheduleMaintenanceModal
          isOpen
          scheduleDate={scheduleDate}
          setScheduleDate={setScheduleDate}
          comment={comment}
          setComment={setComment}
          onSubmit={handleScheduleMaintenance}
          onClose={resetAll}
        />
      )}

      {/* ================= RESOLVE ================= */}
      {showResolvedModal && selectedDefect && (
        <ResolvedRoverMaintenanceModal
          isOpen
          status={selectedDefect.status}
          remarks={resolveRemarks}
          setRemarks={setResolveRemarks}
          onConfirm={handleResolveMaintenance}
          onClose={resetAll}
        />
      )}

      {/* ================= ZOOM ================= */}
      {/* {zoomItem && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setZoomItem(null)}
        >
          <div
            className="bg-white rounded-[1vw] p-[1vw] w-[45vw] max-w-[900px]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-0 right-[50%] bg-black text-white bg-red-400 rounded-full p-2"
              onClick={() => setZoomItem(null)}
            >
              <RxCross2 />
            </button>

            <img
              src={`${BASE_URL}${zoomItem.raw_image_path}`}
              className="w-full h-[50vh] object-cover rounded-lg"
            />
          </div>
        </div>
      )} */}
      {zoomItem && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setZoomItem(null)}
        >
          <div
            className="bg-white rounded-[1vw] p-[1vw] w-[45vw] max-w-[900px]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* IMAGE WRAPPER */}
            <div className="relative">
              {/*  CLOSE BUTTON ON IMAGE */}
              <button
                className="absolute top-[-9px] right-0 z-10
                     bg-black/70 hover:bg-black
                     text-white rounded-full p-2 cursor-pointer"
                onClick={() => setZoomItem(null)}
              >
                <RxCross2 size={18} />
              </button>

              <img
                src={`${BASE_URL}${zoomItem.raw_image_path}`}
                className="w-full h-[50vh] object-cover rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default RoverTable;

//9-feb
// import { useState } from "react";
// import { RxCross2 } from "react-icons/rx";
// import CommonTable from "../../common/Table/CommonTable";

// // Tabel Search
// import TableSearch from "../../common/Table/TableSearch";

// const BASE_URL = import.meta.env.VITE_BASE_URL;

// function RoverTable({ data, onEdit, onDelete }) {
//   const [zoomItem, setZoomItem] = useState(null);

//   // search

//   const [globalFilter, setGlobalFilter] = useState("");

//   const columns = [
//     {
//       field: "raw_image_path",
//       headerName: "Image",
//       minWidth: 100,
//       flexGrow: 0.5,
//       renderCell: (params) => (
//         <div
//           onClick={() => setZoomItem(params.row)}
//           className="flex items-center justify-center w-full h-full cursor-pointer"
//         >
//           <img
//             src={`${BASE_URL}${params.row.raw_image_path}`}
//             alt="rover"
//             className="w-14 h-14 object-cover rounded-lg shadow-sm border border-gray-200"
//             onError={(e) => (e.currentTarget.src = "/fallback.png")}
//           />
//         </div>
//       ),
//     },
//     {
//       field: "section_id",
//       headerName: "Section ID",
//       minWidth: 120,
//       flexGrow: 0.3,
//     },
//     {
//       field: "defect_id",
//       headerName: "Defect ID",
//       minWidth: 100,
//       flexGrow: 0.5,
//     },
//     {
//       field: "pit_id",
//       headerName: "Pit/Pid ID",
//       minWidth: 100,
//       flexGrow: 0.5,
//     },
//     {
//       field: "defect_category",
//       headerName: "Defect Category",
//       minWidth: 130,
//       flexGrow: 0.6,
//     },
//     {
//       field: "defect_type",
//       headerName: "Defect Area",
//       minWidth: 150,
//       flexGrow: 0.8,
//     },
//     {
//       field: "description",
//       headerName: "Description",
//       minWidth: 250,
//       flexGrow: 1.2,
//     },
//     {
//       field: "inspection_datetime",
//       headerName: "Date of Capture",
//       minWidth: 160,
//       flexGrow: 0.7,
//       renderCell: (params) =>
//         params.row.inspection_datetime
//           ? new Date(params.row.inspection_datetime).toLocaleDateString("en-GB")
//           : "",
//     },
//     {
//       field: "status",
//       headerName: "Status",
//       minWidth: 150,
//       flexGrow: 0.7,
//     },
//     // {
//     //   field: 'actions',
//     //   headerName: 'Actions',
//     //   minWidth: 120,
//     //   flexGrow: 0.4,
//     //   sortable: false,
//     //   renderCell: (params) => (
//     //     <ActionsMenu row={params.row} onEdit={onEdit} onDelete={onDelete} />
//     //   ),
//     // },
//   ];

//   const rows = data?.map((item, i) => ({
//     id: item.defect_id || i,
//     sno: i + 1,
//     ...item,
//   }));

//   return (
//     <>
//       <div className="overflow-x-auto w-full overflow-y-hidden">
//         <div className="flex item-start mb-2">
//           <TableSearch
//             value={globalFilter}
//             onChange={setGlobalFilter}
//             placeholder="Search..."
//           />
//         </div>
//         <CommonTable
//           columns={columns}
//           rows={rows}
//           maxHeight="60vh"
//           globalFilter={globalFilter}
//           onGlobalFilterChange={setGlobalFilter}
//         />
//       </div>

//       {/* Zoom Modal */}
//       {zoomItem && (
//         <div
//           className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm"
//           onClick={() => setZoomItem(null)}
//         >
//           <div
//             className="bg-white rounded-[1vw] shadow-[0_0.6vw_1.4vw_rgba(45,175,230,0.35)] p-[1vw] w-[45vw] max-w-[900px] relative flex flex-col overflow-hidden transition-all duration-300"
//             onClick={(e) => e.stopPropagation()}
//           >
//             {/* Close Button */}
//             <button
//               className="absolute top-[1vw] right-[1vw] bg-[#000000B3] hover:bg-[#000000] text-white rounded-full p-[0.5vw] cursor-pointer transition-all"
//               onClick={() => setZoomItem(null)}
//             >
//               <RxCross2 size="1vw" />
//             </button>

//             {/* Image Section */}
//             <div className="w-full h-[50vh] bg-[#EAF6FE] border border-[#E0E0E0] rounded-[0.8vw] overflow-hidden mb-[1vw]">
//               <img
//                 src={`${BASE_URL}${zoomItem.raw_image_path}`}
//                 alt="Zoomed"
//                 className="w-full h-full object-cover rounded-[0.8vw]"
//                 onError={(e) => (e.currentTarget.style.display = "none")}
//               />
//             </div>

//             {/* Details Section */}
//             <div className="p-[0.8vw] overflow-y-auto text-[#363636] text-[0.95rem] sm:text-[1rem] font-urbanist leading-[140%] space-y-[0.6vw]">
//               <div className="grid grid-cols-2 gap-y-[0.5vw] gap-x-[1.2vw]">
//                 <p>
//                   <span className="font-semibold text-[#212121]">
//                     Defect ID:
//                   </span>{" "}
//                   {zoomItem.defect_id}
//                 </p>
//                 <p>
//                   <span className="font-semibold text-[#212121]">Section:</span>{" "}
//                   {zoomItem.section_id}
//                 </p>
//                 <p>
//                   <span className="font-semibold text-[#212121]">
//                     Pit/Pid ID:
//                   </span>{" "}
//                   {zoomItem.pit_id}
//                 </p>
//                 <p>
//                   <span className="font-semibold text-[#212121]">
//                     Category:
//                   </span>{" "}
//                   {zoomItem.defect_category}
//                 </p>
//                 <p>
//                   <span className="font-semibold text-[#212121]">Type:</span>{" "}
//                   {zoomItem.defect_type}
//                 </p>

//                 {/* Full-width fields */}
//                 <p className="col-span-2">
//                   <span className="font-semibold text-[#212121]">
//                     Description:
//                   </span>{" "}
//                   {zoomItem.description || "--"}
//                 </p>

//                 <p className="col-span-2">
//                   <span className="font-semibold text-[#212121]">
//                     Captured:
//                   </span>{" "}
//                   {zoomItem.inspection_datetime
//                     ? new Date(zoomItem.inspection_datetime).toLocaleString()
//                     : "--"}
//                 </p>

//                 <p className="col-span-2">
//                   <span className="font-semibold text-[#212121]">Status:</span>{" "}
//                   <span
//                     className={`px-[0.6vw] py-[0.3vw] rounded-full text-[0.9rem] font-semibold ${
//                       zoomItem.status?.toLowerCase() === "resolved"
//                         ? "bg-[#17974B26] text-[#0D9E00]"
//                         : zoomItem.status?.toLowerCase() ===
//                             "pending for maintenance"
//                           ? "bg-[#FFBB0026] text-[#B68200]"
//                           : "bg-[#DD000026] text-[#DD0000]"
//                     }`}
//                   >
//                     {zoomItem.status}
//                   </span>
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }

// export default RoverTable;

//24-jan-2026

// import { useState } from "react";
// import { RxCross2 } from "react-icons/rx";
// import CommonTable from "../../common/Table/CommonTable";

// // Tabel Search
// import TableSearch from "../../common/Table/TableSearch";

// const BASE_URL = import.meta.env.VITE_BASE_URL;

// function RoverTable({ data, onEdit, onDelete }) {
//   const [zoomItem, setZoomItem] = useState(null);

//   // search

//   const [globalFilter, setGlobalFilter] = useState("");

//   const columns = [
//     {
//       field: "raw_image_path",
//       headerName: "Image",
//       minWidth: 100,
//       flexGrow: 0.5,
//       renderCell: (params) => (
//         <div
//           onClick={() => setZoomItem(params.row)}
//           className="flex items-center justify-center w-full h-full cursor-pointer"
//         >
//           <img
//             src={`${BASE_URL}${params.row.raw_image_path}`}
//             alt="rover"
//             className="w-14 h-14 object-cover rounded-lg shadow-sm border border-gray-200"
//             onError={(e) => (e.currentTarget.src = "/fallback.png")}
//           />
//         </div>
//       ),
//     },
//     {
//       field: "section_id",
//       headerName: "Section ID",
//       minWidth: 120,
//       flexGrow: 0.3,
//     },
//     {
//       field: "defect_id",
//       headerName: "Defect ID",
//       minWidth: 100,
//       flexGrow: 0.5,
//     },
//     {
//       field: "pit_id",
//       headerName: "Pit/Pid ID",
//       minWidth: 100,
//       flexGrow: 0.5,
//     },
//     {
//       field: "defect_category",
//       headerName: "Defect Category",
//       minWidth: 130,
//       flexGrow: 0.6,
//     },
//     {
//       field: "defect_type",
//       headerName: "Defect Area",
//       minWidth: 150,
//       flexGrow: 0.8,
//     },
//     {
//       field: "description",
//       headerName: "Description",
//       minWidth: 250,
//       flexGrow: 1.2,
//     },
//     {
//       field: "inspection_datetime",
//       headerName: "Date of Capture",
//       minWidth: 160,
//       flexGrow: 0.7,
//       renderCell: (params) =>
//         params.row.inspection_datetime
//           ? new Date(params.row.inspection_datetime).toLocaleDateString("en-GB")
//           : "",
//     },
//     {
//       field: "status",
//       headerName: "Status",
//       minWidth: 150,
//       flexGrow: 0.7,
//     },
//     // {
//     //   field: 'actions',
//     //   headerName: 'Actions',
//     //   minWidth: 120,
//     //   flexGrow: 0.4,
//     //   sortable: false,
//     //   renderCell: (params) => (
//     //     <ActionsMenu row={params.row} onEdit={onEdit} onDelete={onDelete} />
//     //   ),
//     // },
//   ];

//   const rows = data?.map((item, i) => ({
//     id: item.defect_id || i,
//     sno: i + 1,
//     ...item,
//   }));

//   return (
//     <>
//       {/* <div className="overflow-x-auto">

//     </div> */}
//       {/* <CommonTable columns={columns} rows={rows} /> */}
//       <div className="overflow-x-auto w-full overflow-y-hidden">
//         <div className="flex item-start">
//           <TableSearch
//             value={globalFilter}
//             onChange={setGlobalFilter}
//             placeholder="Search users..."
//           />
//         </div>
//         <CommonTable
//           columns={columns}
//           rows={rows}
//           maxHeight="65vh"
//           globalFilter={globalFilter}
//           onGlobalFilterChange={setGlobalFilter}
//         />
//       </div>

//       {/* Zoom Modal */}
//       {zoomItem && (
//         <div
//           className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm"
//           onClick={() => setZoomItem(null)}
//         >
//           <div
//             className="bg-white rounded-[1vw] shadow-[0_0.6vw_1.4vw_rgba(45,175,230,0.35)] p-[1vw] w-[45vw] max-w-[900px] relative flex flex-col overflow-hidden transition-all duration-300"
//             onClick={(e) => e.stopPropagation()}
//           >
//             {/* Close Button */}
//             <button
//               className="absolute top-[1vw] right-[1vw] bg-[#000000B3] hover:bg-[#000000] text-white rounded-full p-[0.5vw] cursor-pointer transition-all"
//               onClick={() => setZoomItem(null)}
//             >
//               <RxCross2 size="1vw" />
//             </button>

//             {/* Image Section */}
//             <div className="w-full h-[50vh] bg-[#EAF6FE] border border-[#E0E0E0] rounded-[0.8vw] overflow-hidden mb-[1vw]">
//               <img
//                 src={`${BASE_URL}${zoomItem.raw_image_path}`}
//                 alt="Zoomed"
//                 className="w-full h-full object-cover rounded-[0.8vw]"
//                 onError={(e) => (e.currentTarget.style.display = "none")}
//               />
//             </div>

//             {/* Details Section */}
//             <div className="p-[0.8vw] overflow-y-auto text-[#363636] text-[0.95rem] sm:text-[1rem] font-urbanist leading-[140%] space-y-[0.6vw]">
//               <div className="grid grid-cols-2 gap-y-[0.5vw] gap-x-[1.2vw]">
//                 <p>
//                   <span className="font-semibold text-[#212121]">
//                     Defect ID:
//                   </span>{" "}
//                   {zoomItem.defect_id}
//                 </p>
//                 <p>
//                   <span className="font-semibold text-[#212121]">Section:</span>{" "}
//                   {zoomItem.section_id}
//                 </p>
//                 <p>
//                   <span className="font-semibold text-[#212121]">
//                     Pit/Pid ID:
//                   </span>{" "}
//                   {zoomItem.pit_id}
//                 </p>
//                 <p>
//                   <span className="font-semibold text-[#212121]">
//                     Category:
//                   </span>{" "}
//                   {zoomItem.defect_category}
//                 </p>
//                 <p>
//                   <span className="font-semibold text-[#212121]">Type:</span>{" "}
//                   {zoomItem.defect_type}
//                 </p>

//                 {/* Full-width fields */}
//                 <p className="col-span-2">
//                   <span className="font-semibold text-[#212121]">
//                     Description:
//                   </span>{" "}
//                   {zoomItem.description || "--"}
//                 </p>

//                 <p className="col-span-2">
//                   <span className="font-semibold text-[#212121]">
//                     Captured:
//                   </span>{" "}
//                   {zoomItem.inspection_datetime
//                     ? new Date(zoomItem.inspection_datetime).toLocaleString()
//                     : "--"}
//                 </p>

//                 <p className="col-span-2">
//                   <span className="font-semibold text-[#212121]">Status:</span>{" "}
//                   <span
//                     className={`px-[0.6vw] py-[0.3vw] rounded-full text-[0.9rem] font-semibold ${
//                       zoomItem.status?.toLowerCase() === "resolved"
//                         ? "bg-[#17974B26] text-[#0D9E00]"
//                         : zoomItem.status?.toLowerCase() ===
//                             "pending for maintenance"
//                           ? "bg-[#FFBB0026] text-[#B68200]"
//                           : "bg-[#DD000026] text-[#DD0000]"
//                     }`}
//                   >
//                     {zoomItem.status}
//                   </span>
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }

// export default RoverTable;
