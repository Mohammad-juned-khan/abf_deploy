import { useState } from "react";
import { RiExpandDiagonalFill } from "react-icons/ri";
import { RxCross2 } from "react-icons/rx";
import { useDispatch } from "react-redux";

import {
  createRoverMaintenanceInstant,
  createRoverMaintenanceResolved,
  createRoverMaintenanceSchedule,
  fetchRoverData,
} from "../../features/rover/roverSlice";

import CustomButton from "../../common/custom/CustomButton";
import RoverRealTimeMaintenanceModal from "./RoverRealTimeMaintenanceModal";
import RoverScheduleMaintenanceModal from "./RoverScheduleMaintenanceModal";

import ResolvedRoverMaintenanceModal from "./ResolvedRoverMaintenanceModal";

const BASE_URL = import.meta.env.VITE_BASE_URL;

function RoverGrid({ data, viewType }) {
  const dispatch = useDispatch();

  const [zoomItem, setZoomItem] = useState(null);

  // ===== Modal states =====
  const [selectedDefect, setSelectedDefect] = useState(null);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [showInstant, setShowInstant] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);

  // ===== Form states =====
  const [scheduleDate, setScheduleDate] = useState("");
  const [comment, setComment] = useState("");

  /* ================= API HANDLERS ================= */

  /* ================= RESOLVE STATES (ADDED ONLY) ================= */
  const [showResolvedModal, setShowResolvedModal] = useState(false);
  const [selectedRover, setSelectedRover] = useState(null);
  const [resolveRemarks, setResolveRemarks] = useState("");

  /* ================= RESOLVE HANDLER ================= */
  const handleResolveRoverMaintenance = async () => {
    try {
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

      setShowResolvedModal(false);
      setResolveRemarks("");
      setSelectedRover(null);
    } catch (err) {
      console.error("Resolve rover maintenance failed", err);
    }
  };

  const handleInstantMaintenance = async () => {
    try {
      await dispatch(
        createRoverMaintenanceInstant({
          defect_id: selectedDefect.defect_id,
          data: { reason: comment },
        }),
      ).unwrap();

      dispatch(fetchRoverData());
      resetModals();
    } catch (err) {
      console.error("Rover instant maintenance failed", err);
    }
  };

  const handleScheduleMaintenance = async () => {
    try {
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
      resetModals();
    } catch (err) {
      console.error("Rover schedule maintenance failed", err);
    }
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[1.5vw]  ">
        {data.map((d, i) => (
          <div
            key={d.defect_id || i}
            // shadow-[0_0.4vw_1vw_rgba(45,175,230,0.2)]
            className="rounded-[1.5vw] shadow-[0_0.4vw_1vw_rgba(45,175,230,0.2)]  flex flex-col bg-white p-[14px] 
            transition-all hover:shadow-[0_0.6vw_1.4vw_rgba(45,175,230,0.35)] "
          >
            {/* IMAGE */}
            <div className="relative w-full h-[25vh] rounded-[1vw] overflow-hidden">
              <img
                src={`${BASE_URL}${d.raw_image_path}`}
                alt={`Pit ${d.defect_id}`}
                className="w-full h-full object-cover"
                onError={(e) => (e.currentTarget.style.display = "none")}
              />

              <button
                onClick={() => setZoomItem(d)}
                className="absolute top-[0.6vw] right-[0.6vw] bg-white/80 rounded-full p-[0.4vw] cursor-pointer"
              >
                <RiExpandDiagonalFill size="1vw" />
              </button>

              <span className="absolute bottom-[0.6vw] left-[0.6vw] text-white text-[0.8rem] font-semibold bg-black/50 px-[0.8vw] py-[0.4vw] rounded">
                Pit #{d.defect_id}
              </span>
            </div>

            {/* DETAILS */}
            <div className="pt-[0.8vw] space-y-[0.3vw] flex-1">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-[#212121]">
                  #{d.defect_id}
                </span>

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

              <p className="text-[0.9rem] text-[#363636]">
                <b>Defect:</b> {d.defect_type}
              </p>
              <p className="text-[0.9rem] text-[#363636]">
                <b>Section:</b> {d.section_id}
              </p>
              <p className="text-[0.9rem] text-[#363636]">
                <b>Captured:</b>{" "}
                {new Date(d.inspection_datetime).toLocaleString()}
              </p>
            </div>

            {/* ACTIONS */}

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
                      setShowResolvedModal(true);
                    }}
                    className="h-[40px] px-4 bg-green-600 text-sm"
                  >
                    Resolved Maintenance
                  </CustomButton>
                )
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ================= SELECT MAINTENANCE TYPE ================= */}
      {showMaintenanceModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50 ">
          <div className="bg-white rounded-[12px] w-full max-w-sm shadow-lg">
            <div className="flex justify-between items-center bg-[#EBF5FA] px-5 py-3">
              <h2 className="text-[20px] font-semibold">
                Select Maintenance Type
              </h2>
              <button onClick={resetModals} className="cursor-pointer">
                ✕
              </button>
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
                className="h-[40px] !text-[#27A5CC] bg-white border !border-[#27A5CC]"
              >
                Schedule Maintenance
              </CustomButton>

              <div className="flex justify-end">
                <CustomButton
                  onClick={resetModals}
                  // bg-gray-300 h-[40px] text-black
                  className="h-[36px] w-[80px] !text-[#27A5CC] font-urbanist bg-white border !border-[#27A5CC]"
                >
                  Cancel
                </CustomButton>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= REAL-TIME MODAL ================= */}
      {showInstant && (
        <RoverRealTimeMaintenanceModal
          isOpen={showInstant}
          comment={comment}
          setComment={setComment}
          onSubmit={handleInstantMaintenance}
          onClose={resetModals}
        />
      )}

      {/* ================= SCHEDULE MODAL ================= */}
      {showSchedule && (
        <RoverScheduleMaintenanceModal
          isOpen={showSchedule}
          scheduleDate={scheduleDate}
          setScheduleDate={setScheduleDate}
          comment={comment}
          setComment={setComment}
          onSubmit={handleScheduleMaintenance}
          onClose={resetModals}
        />
      )}

      {/* ================= RESOLVE MODAL ================= */}

      {showResolvedModal && selectedDefect && (
        <ResolvedRoverMaintenanceModal
          isOpen={showResolvedModal}
          status={selectedDefect.status}
          remarks={resolveRemarks}
          setRemarks={setResolveRemarks}
          onConfirm={handleResolveRoverMaintenance}
          onClose={() => {
            setShowResolvedModal(false);
            setResolveRemarks("");
            setSelectedDefect(null);
          }}
        />
      )}

      {/* ================= ZOOM MODAL ================= */}

      {/* Zoom Modal */}
      {zoomItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm "
          onClick={() => setZoomItem(null)}
        >
          <div
            className="bg-white rounded-[1vw] shadow-[0_0.6vw_1.4vw_rgba(45,175,230,0.35)] p-[1vw] w-[45vw] max-w-[900px] relative flex flex-col overflow-hidden transition-all duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              className="absolute top-[1vw] right-[1vw] bg-[#000000B3] hover:bg-[#000000] text-white rounded-full p-[0.5vw] cursor-pointer transition-all"
              onClick={() => setZoomItem(null)}
            >
              <RxCross2 size="1vw" />
            </button>

            {/* Zoomed Image */}
            <div className="w-full h-[50vh] bg-[#EAF6FE] border border-[#E0E0E0] rounded-[0.8vw] overflow-hidden  mb-[1vw]">
              <img
                src={`${BASE_URL}${zoomItem.raw_image_path}`}
                alt={`Pit ${zoomItem.defect_id}`}
                className="w-full h-full object-cover rounded-[0.8vw]"
                onError={(e) => (e.currentTarget.style.display = "none")}
              />
            </div>

            {/* Zoomed Details */}
            <div className="mt-[0.6vw] space-y-[0.4vw] text-[0.95rem] sm:text-[1rem] text-[#363636] font-urbanist leading-[140%] overflow-y-auto max-h-[55vh]">
              <h3 className="text-[#212121] font-semibold text-[1rem] sm:text-[1.2rem] leading-[130%]">
                Pit #{zoomItem.defect_id}
              </h3>

              <p>
                <span className="font-semibold text-[#4A4A4A]">Defect:</span>{" "}
                {zoomItem.defect_type}
              </p>
              <p>
                <span className="font-semibold text-[#4A4A4A]">Location:</span>{" "}
                Section {zoomItem.section_id}
              </p>
              <p>
                <span className="font-semibold text-[#4A4A4A]">Captured:</span>{" "}
                {zoomItem.inspection_datetime
                  ? new Date(zoomItem.inspection_datetime).toLocaleString()
                  : "--"}
              </p>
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

export default RoverGrid;
