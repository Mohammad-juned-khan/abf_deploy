import toastService from "../../components/toastService";
import { useEffect, useState } from "react";
import { RiExpandDiagonalFill } from "react-icons/ri";
import { RxCross2 } from "react-icons/rx";
import { useDispatch } from "react-redux";

import {
  createFtaMaintenanceInstant,
  createFtaMaintenanceResolved,
  createFtaMaintenanceSchedule,
  fetchFta,
} from "../../features/fta/ftaSlice";

import CustomButton from "../../common/custom/CustomButton";
import { fetchFtaDateForMaintenanceScheduleService } from "../../Services/FtaService/ftaService";
import RealTimeMaintenanceModal from "./RealTimeMaintenanceModal";
import ResolveMaintenanceModal from "./ResolveMaintenanceModal";
import ScheduleMaintenanceModal from "./ScheduleMaintenanceModal";

const BASE_URL = import.meta.env.VITE_BASE_URL;

function FtaGrid({ data, viewType }) {
  const dispatch = useDispatch();

  const [zoomItem, setZoomItem] = useState(null);
  const [selectedDefect, setSelectedDefect] = useState(null);

  // before maintenance
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [showInstant, setShowInstant] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);

  // after maintenance
  const [showResolveModal, setShowResolveModal] = useState(false);

  // form states

  const [comment, setComment] = useState("");
  const [resolveRemarks, setResolveRemarks] = useState("");

  //
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [maintenanceDates, setMaintenanceDates] = useState([]);
  const [scheduleDate, setScheduleDate] = useState("");

  useEffect(() => {
    if (!showSchedule || !selectedDefect?.section_no) return;

    const getDates = async () => {
      try {
        const res = await fetchFtaDateForMaintenanceScheduleService(
          selectedDefect.section_no,
        );

        setMaintenanceDates(res.future_maintenance_dates || []);
      } catch (error) {
        console.error(error);
      }
    };

    getDates();
  }, [showSchedule, selectedDefect?.section_no]);

  //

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

  const resetAll = () => {
    setShowMaintenanceModal(false);
    setShowInstant(false);
    setShowSchedule(false);
    setShowResolveModal(false);

    setScheduleDate("");
    setComment("");
    setResolveRemarks("");
    setSelectedDefect(null);
  };

  const resetModals = () => {
    setShowInstant(false);
    setShowSchedule(false);
    setShowMaintenanceModal(false);
    setScheduleDate("");
    setComment("");
    setSelectedDefect(null);
  };

  return (
    <>
      {/* ================= GRID ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map((d, i) => (
          <div
            key={d.id || i}
            className="rounded-[1.5vw] shadow-[0_0.4vw_1vw_rgba(45,175,230,0.2)]
              flex flex-col bg-white p-[14px]"
          >
            {/* IMAGE */}
            <div className="relative w-full h-[25vh] rounded-[1vw] overflow-hidden">
              <img
                src={`${BASE_URL}${d.raw_image_path}`}
                alt={d.defect_id}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setZoomItem(d)}
                className="absolute top-[0.6vw] right-[0.6vw] bg-white/80 rounded-full p-[0.4vw] cursor-pointer"
              >
                <RiExpandDiagonalFill size="1vw" />
              </button>
            </div>

            {/* DETAILS */}
            <div className="mt-3 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-semibold">#{d.defect_id}</span>

                <span
                  className={`text-[0.75rem] px-3 py-1 rounded-full font-medium ${
                    d.status?.toLowerCase() === "resolved"
                      ? "bg-[#17974B26] text-[#0D9E00]"
                      : d.status?.toLowerCase() === "pending for maintenance"
                        ? "bg-[#FFBB0026] text-[#B68200]"
                        : "bg-[#DD000026] text-[#DD0000]"
                  }`}
                >
                  {d.status}
                </span>
              </div>

              <p className="text-sm  text-[#363636]">
                <b>Defect:</b> {d.defect_type}
              </p>
              <p className="text-sm text-[#363636]">
                <b>Section:</b> {d.section_no}
              </p>

              {d.status?.toLowerCase() === "pending" && d.maintenance_date && (
                <p className="text-sm text-[#363636]">
                  <b>Maintenance Date:</b>{" "}
                  {new Date(d.maintenance_date).toLocaleDateString()}
                </p>
              )}
            </div>

            {/* ACTION */}
            <div className="flex gap-3 mt-4">
              {viewType === "before" ? (
                <CustomButton
                  onClick={() => {
                    setSelectedDefect(d);
                    setShowMaintenanceModal(true);
                  }}
                  className="h-[40px] px-4 bg-[#27A5CC] text-sm"
                >
                  Mark For Maintenance
                </CustomButton>
              ) : (
                d.status?.toLowerCase() !== "resolved" && (
                  <CustomButton
                    onClick={() => {
                      setSelectedDefect(d);
                      setShowResolveModal(true);
                    }}
                    className="h-[40px] px-4 bg-green-600 text-sm"
                  >
                    Resolve Maintenance
                  </CustomButton>
                )
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ================= BEFORE MAINTENANCE MODALS ================= */}

      {showMaintenanceModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
          <div className="bg-white rounded-[12px] w-full max-w-sm shadow-lg cursor-pointer">
            <div className="bg-[#EBF5FA] px-5 py-3 flex justify-between">
              <h2 className="font-semibold">Select Maintenance Type</h2>
              <button className="cursor-pointer" onClick={resetModals}>✕</button>
            </div>

            <div className="p-5 flex flex-col gap-4">
              <CustomButton
                onClick={() => {
                  setShowInstant(true);
                  setShowMaintenanceModal(false);
                }}
                className="h-[40px] bg-[#27A5CC]"
              >
                Real-Time Maintenance
              </CustomButton>

              <CustomButton
                onClick={() => {
                  setShowSchedule(true);
                  setShowMaintenanceModal(false);
                }}
                //h-[40px] bg-[#27A5CC] border border-[#27A5CC] text-[#27A5CC
                className="h-[40px] !text-[#27A5CC] bg-white border !border-[#27A5CC]"
              >
                Schedule Maintenance
              </CustomButton>
            </div>
          </div>
        </div>
      )}

      {showInstant && (
        <RealTimeMaintenanceModal
          isOpen={showInstant}
          comment={comment}
          setComment={setComment}
          onSubmit={handleInstantMaintenance}
          onClose={resetAll}
        />
      )}

      {showSchedule && (
        <ScheduleMaintenanceModal
          isOpen={showSchedule}
          scheduleDate={scheduleDate}
          setScheduleDate={setScheduleDate}
          maintenanceDates={maintenanceDates}
          comment={comment}
          setComment={setComment}
          // onSubmit={handleSubmit}
          onSubmit={handleScheduleMaintenance}
          onClose={() => setShowSchedule(false)}
        />
      )}

      {showResolveModal && selectedDefect && (
        <ResolveMaintenanceModal
          isOpen={showResolveModal}
          status={selectedDefect.status}
          remarks={resolveRemarks}
          setRemarks={setResolveRemarks}
          onConfirm={handleResolveMaintenance}
          onClose={resetAll}
        />
      )}

      {/* ================= ZOOM MODAL ================= */}

      {zoomItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center
               bg-black/50 backdrop-blur-sm"
          onClick={() => setZoomItem(null)}
        >
          <div
            className="bg-white rounded-[1vw]
                 shadow-[0_0.6vw_1.4vw_rgba(45,175,230,0.35)]
                 p-[1vw] w-[90vw] max-w-[1400px]
                 relative flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              className="absolute top-[1vw] right-[1vw]
                   bg-[#000000B3] hover:bg-[#000000]
                   text-white rounded-full p-[0.5vw] cursor-pointer"
              onClick={() => setZoomItem(null)}
            >
              <RxCross2 size="1vw" />
            </button>

            {/* Image */}
            <div
              className="w-full bg-black border border-[#E0E0E0]
                      rounded-[0.8vw] overflow-hidden mb-[1vw] flex items-center justify-center"
            >
              <img
                src={`${BASE_URL}${zoomItem.raw_image_path}`}
                alt={`FTA ${zoomItem.defect_id}`}
                className="w-full h-auto max-h-[70vh] object-contain rounded-[0.8vw]"
                onError={(e) => (e.currentTarget.style.display = "none")}
              />
            </div>

            {/* Details */}
            <div
              className="mt-[0.6vw] space-y-[0.4vw]
                      text-[0.95rem] sm:text-[1rem]
                      text-[#363636] font-urbanist
                      leading-[140%] overflow-y-auto max-h-[55vh]"
            >
              <h3 className="text-[#212121] font-semibold text-[1rem] sm:text-[1.2rem]">
                FTA #{zoomItem.defect_id}
              </h3>

              <p>
                <span className="font-semibold text-[#4A4A4A]">Defect:</span>{" "}
                {zoomItem.defect_type}
              </p>

              <p>
                <span className="font-semibold text-[#4A4A4A]">Section:</span>{" "}
                {zoomItem.section_no}
              </p>

              <p>
                <span className="font-semibold text-[#4A4A4A]">Captured:</span>{" "}
                {zoomItem.inspection_datetime
                  ? new Date(zoomItem.inspection_datetime).toLocaleString()
                  : "--"}
              </p>

              {zoomItem.maintenance_date && (
                <p>
                  <span className="font-semibold text-[#4A4A4A]">
                    Maintenance Date:
                  </span>{" "}
                  {new Date(zoomItem.maintenance_date).toLocaleDateString()}
                </p>
              )}

              <p>
                <span className="font-semibold text-[#4A4A4A]">Status:</span>{" "}
                <span
                  className={`px-[0.6vw] py-[0.3vw] rounded-full text-[0.9rem] font-semibold ${
                    zoomItem.status?.toLowerCase() === "resolved"
                      ? "bg-[#17974B26] text-[#0D9E00]"
                      : zoomItem.status?.toLowerCase() ===
                          "pending for maintenance"
                        ? "bg-[#FFBB0026] text-[#B68200]"
                        : "bg-[#DD000026] text-[#DD0000]"
                  }`}
                >
                  {zoomItem.status}
                </span>
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default FtaGrid;
