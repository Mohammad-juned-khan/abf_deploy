import toastService from "../../components/toastService";
import { useEffect, useState } from "react";
import { RxCross2 } from "react-icons/rx";
import { useDispatch } from "react-redux";

import CommonTable from "../../common/Table/CommonTable";
import TableSearch from "../../common/Table/TableSearch";
import CustomButton from "../../common/custom/CustomButton";

import {
  createFtaMaintenanceInstant,
  createFtaMaintenanceResolved,
  createFtaMaintenanceSchedule,
  fetchFta,
} from "../../features/fta/ftaSlice";

import { fetchFtaDateForMaintenanceScheduleService } from "../../Services/FtaService/ftaService";

import RealTimeMaintenanceModal from "./RealTimeMaintenanceModal";
import ResolveMaintenanceModal from "./ResolveMaintenanceModal";
import ScheduleMaintenanceModal from "./ScheduleMaintenanceModal";

const BASE_URL = import.meta.env.VITE_BASE_URL;

function FtaTable({ data = [], viewType }) {
  const dispatch = useDispatch();

  const [zoomItem, setZoomItem] = useState(null);
  const [globalFilter, setGlobalFilter] = useState("");

  const [selectedDefect, setSelectedDefect] = useState(null);

  // BEFORE MAINTENANCE
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [showInstant, setShowInstant] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);

  // AFTER MAINTENANCE
  const [showResolveModal, setShowResolveModal] = useState(false);

  // FORM STATES
  const [comment, setComment] = useState("");
  const [resolveRemarks, setResolveRemarks] = useState("");
  const [scheduleDate, setScheduleDate] = useState("");
  const [maintenanceDates, setMaintenanceDates] = useState([]);

  /* ================= FETCH SCHEDULE DATES ================= */

  useEffect(() => {
    if (!showSchedule || !selectedDefect?.section_no) return;

    const fetchDates = async () => {
      try {
        const res = await fetchFtaDateForMaintenanceScheduleService(
          selectedDefect.section_no,
        );
        setMaintenanceDates(res.future_maintenance_dates || []);
      } catch (err) {
        console.error(err);
      }
    };

    fetchDates();
  }, [showSchedule, selectedDefect]);

  /* ================= RESET ================= */

  const resetAll = () => {
    setShowMaintenanceModal(false);
    setShowInstant(false);
    setShowSchedule(false);
    setShowResolveModal(false);

    setSelectedDefect(null);
    setComment("");
    setResolveRemarks("");
    setScheduleDate("");
  };

  /* ================= API HANDLERS ================= */

  const handleInstantMaintenance = async () => {
    try {
      await dispatch(
        createFtaMaintenanceInstant({
          defect_id: selectedDefect.defect_id,
          data: { reason: comment },
        }),
      ).unwrap();

      dispatch(fetchFta());
      resetAll();
    } catch (err) {
      console.error("Instant maintenance failed", err);
      toastService.error(typeof err === "string" ? err : "Instant maintenance failed");
    }
  };

  const handleScheduleMaintenance = async () => {
    try {
      await dispatch(
        createFtaMaintenanceSchedule({
          defect_id: selectedDefect.defect_id,
          data: {
            maintenance_date: scheduleDate,
            reason: comment || "Scheduled maintenance",
          },
        }),
      ).unwrap();

      toastService.success("Maintenance scheduled");
      await dispatch(fetchFta());
      resetAll();
    } catch (err) {
      console.error("Schedule maintenance failed", err);
      toastService.error(typeof err === "string" ? err : "Schedule maintenance failed");
    }
  };

  const handleResolveMaintenance = async () => {
    try {
      await dispatch(
        createFtaMaintenanceResolved({
          defect_id: selectedDefect.defect_id,
          data: {
            post_maintenance_status: "Resolved",
            remarks: resolveRemarks,
          },
        }),
      ).unwrap();

      toastService.success("Maintenance resolved");
      await dispatch(fetchFta());
      resetAll();
    } catch (err) {
      console.error("Resolve maintenance failed", err);
      toastService.error(typeof err === "string" ? err : "Resolve maintenance failed");
    }
  };

  /* ================= TABLE COLUMNS ================= */

  const columns = [
    {
      field: "raw_image_path",
      headerName: "Image",
      minWidth: 90,
      renderCell: (params) => (
        <img
          src={`${BASE_URL}${params.row.raw_image_path}`}
          alt="fta"
          onClick={() => setZoomItem(params.row)}
          className="w-12 h-12 rounded-lg object-cover cursor-pointer"
        />
      ),
    },
    { field: "defect_id", headerName: "Defect ID", minWidth: 120 },
    { field: "section_no", headerName: "Section", minWidth: 90 },
    { field: "pit_id", headerName: "Pit", minWidth: 80 },
    { field: "defect_type", headerName: "Defect Type", minWidth: 140 },
    { field: "defect_severity", headerName: "Severity", minWidth: 100 },

    {
      field: "inspection_datetime",
      headerName: "Inspection Date",
      minWidth: 160,
      flexGrow: 0.7,
      renderCell: (params) =>
        params.row.inspection_datetime
          ? new Date(params.row.inspection_datetime).toLocaleDateString("en-GB")
          : "--",
    },

    {
      field: "status",
      headerName: "Status",
      minWidth: 140,
    },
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
              className="h-[34px] px-4 bg-[#27A5CC] text-xs"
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
              className="h-[34px] px-4 bg-green-600 text-xs"
              onClick={() => {
                setSelectedDefect(row);
                setShowResolveModal(true);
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

  const rows = data.map((d, i) => ({ id: d.id || i, ...d }));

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
        globalFilter={globalFilter}
        onGlobalFilterChange={setGlobalFilter}
        maxHeight="60vh"
      />

      {/* ================= MODALS ================= */}

      {showMaintenanceModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30 z-50">
          <div className="bg-white rounded-[12px] w-full max-w-sm shadow-lg">
            <div className="bg-[#EBF5FA] px-5 py-3 flex justify-between">
              <h2 className="font-semibold">Select Maintenance Type</h2>
              <button onClick={resetAll}>✕</button>
            </div>

            <div className="p-5 flex flex-col gap-3">
              <CustomButton
                onClick={() => {
                  setShowInstant(true);
                  setShowMaintenanceModal(false);
                }}
                className="w-full h-[44px] rounded-lg bg-[#27A5CC] text-white font-semibold"
              >
                Real-Time Maintenance
              </CustomButton>

              <CustomButton
                onClick={() => {
                  setShowSchedule(true);
                  setShowMaintenanceModal(false);
                }}
                className="w-full h-[44px] rounded-lg border-1 border-[#27A5CC]
             bg-white !text-[#27A5CC] font-semibold"
              >
                Schedule Maintenance
              </CustomButton>
            </div>
          </div>
        </div>
      )}

      {showInstant && (
        <RealTimeMaintenanceModal
          isOpen
          comment={comment}
          setComment={setComment}
          onSubmit={handleInstantMaintenance}
          onClose={resetAll}
        />
      )}

      {showSchedule && (
        <ScheduleMaintenanceModal
          isOpen
          scheduleDate={scheduleDate}
          setScheduleDate={setScheduleDate}
          maintenanceDates={maintenanceDates}
          comment={comment}
          setComment={setComment}
          onSubmit={handleScheduleMaintenance}
          onClose={resetAll}
        />
      )}

      {showResolveModal && selectedDefect && (
        <ResolveMaintenanceModal
          isOpen
          status={selectedDefect.status}
          remarks={resolveRemarks}
          setRemarks={setResolveRemarks}
          onConfirm={handleResolveMaintenance}
          onClose={resetAll}
        />
      )}

      {/* ================= IMAGE ZOOM ================= */}

      {zoomItem && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setZoomItem(null)}
        >
          <div
            className="bg-white rounded-[1vw] p-[1vw] w-[90vw] max-w-[1400px]"
            onClick={(e) => e.stopPropagation()}
          >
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
                className="w-full h-auto max-h-[80vh] object-contain rounded-lg bg-black"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default FtaTable;

// import { useState } from "react";
// import { RxCross2 } from "react-icons/rx";

// import CommonTable from "../../common/Table/CommonTable";
// import TableSearch from "../../common/Table/TableSearch";

// const BASE_URL = import.meta.env.VITE_BASE_URL;

// function FtaTable({ data }) {
//   const [zoomItem, setZoomItem] = useState(null);
//   const [globalFilter, setGlobalFilter] = useState("");

//   const columns = [
//     {
//       field: "raw_image_path",
//       headerName: "Image",
//       minWidth: 100,
//       flexGrow: 0.4,
//       renderCell: (params) => (
//         <div
//           onClick={() => setZoomItem(params.row)}
//           className="flex items-center justify-center w-full h-full cursor-pointer"
//         >
//           <img
//             src={`${BASE_URL}${params.row.raw_image_path}`}
//             alt="fta"
//             className="w-14 h-14 object-cover rounded-lg shadow-sm border border-gray-200"
//             onError={(e) => (e.currentTarget.src = "/fallback.png")}
//           />
//         </div>
//       ),
//     },
//     {
//       field: "defect_id",
//       headerName: "Defect ID",
//       minWidth: 120,
//       flexGrow: 0.5,
//     },
//     {
//       field: "section_no",
//       headerName: "Section No",
//       minWidth: 110,
//       flexGrow: 0.4,
//     },
//     {
//       field: "pit_id",
//       headerName: "Pit ID",
//       minWidth: 90,
//       flexGrow: 0.4,
//     },
//     {
//       field: "defect_category",
//       headerName: "Defect Category",
//       minWidth: 140,
//       flexGrow: 0.6,
//     },
//     {
//       field: "defect_type",
//       headerName: "Defect Type",
//       minWidth: 140,
//       flexGrow: 0.6,
//     },
//     {
//       field: "defect_severity",
//       headerName: "Severity",
//       minWidth: 100,
//       flexGrow: 0.4,
//     },
//     {
//       field: "temperature_reading",
//       headerName: "Temp (°C)",
//       minWidth: 110,
//       flexGrow: 0.4,
//     },
//     {
//       field: "inspection_datetime",
//       headerName: "Inspection Date",
//       minWidth: 160,
//       flexGrow: 0.6,
//       renderCell: (params) =>
//         params.row.inspection_datetime
//           ? new Date(params.row.inspection_datetime).toLocaleDateString("en-GB")
//           : "--",
//     },
//     {
//       field: "status",
//       headerName: "Status",
//       minWidth: 120,
//       flexGrow: 0.5,
//     },
//   ];

//   const rows = data?.map((item, index) => ({
//     id: item.id || index,
//     sno: index + 1,
//     ...item,
//   }));

//   return (
//     <>
//       {/* TABLE + SEARCH */}
//       <div className="overflow-x-auto w-full overflow-y-hidden">
//         <div className="flex items-start mb-2">
//           <TableSearch
//             value={globalFilter}
//             onChange={setGlobalFilter}
//             placeholder="Search.."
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

//       {/* IMAGE ZOOM MODAL */}
//       {zoomItem && (
//         <div
//           className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm"
//           onClick={() => setZoomItem(null)}
//         >
//           <div
//             className="bg-white rounded-[1vw] shadow-[0_0.6vw_1.4vw_rgba(45,175,230,0.35)]
//               p-[1vw] w-[45vw] max-w-[900px] relative flex flex-col"
//             onClick={(e) => e.stopPropagation()}
//           >
//             {/* CLOSE */}
//             <button
//               className="absolute top-[1vw] right-[1vw] bg-black/70 hover:bg-black
//                 text-white rounded-full p-[0.5vw]"
//               onClick={() => setZoomItem(null)}
//             >
//               <RxCross2 size="1vw" />
//             </button>

//             {/* IMAGE */}
//             <div className="w-full h-[50vh] bg-[#EAF6FE] border rounded-[0.8vw] overflow-hidden mb-[1vw]">
//               <img
//                 src={`${BASE_URL}${zoomItem.raw_image_path}`}
//                 alt="FTA Zoom"
//                 className="w-full h-full object-cover"
//               />
//             </div>

//             {/* DETAILS */}
//             <div className="grid grid-cols-2 gap-3 text-sm text-[#363636]">
//               <p><b>Defect ID:</b> {zoomItem.defect_id}</p>
//               <p><b>Section:</b> {zoomItem.section_no}</p>
//               <p><b>Pit ID:</b> {zoomItem.pit_id}</p>
//               <p><b>Category:</b> {zoomItem.defect_category}</p>
//               <p><b>Type:</b> {zoomItem.defect_type}</p>
//               <p><b>Severity:</b> {zoomItem.defect_severity}</p>
//               <p><b>Temperature:</b> {zoomItem.temperature_reading} °C</p>

//               <p className="col-span-2">
//                 <b>Description:</b> {zoomItem.description || "--"}
//               </p>

//               <p className="col-span-2">
//                 <b>Maintenance Mode:</b> {zoomItem.maintenance_mode || "--"}
//               </p>

//               <p className="col-span-2">
//                 <b>Status:</b>{" "}
//                 <span
//                   className={`px-3 py-1 rounded-full text-xs font-semibold
//                     ${
//                       zoomItem.status?.toLowerCase() === "resolved"
//                         ? "bg-green-100 text-green-700"
//                         : "bg-yellow-100 text-yellow-700"
//                     }`}
//                 >
//                   {zoomItem.status}
//                 </span>
//               </p>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }

// export default FtaTable;
