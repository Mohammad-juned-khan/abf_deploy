import { useState } from "react";
import CustomButton from "../../common/custom/CustomButton";
import CustomInput from "../../common/custom/CustomInput";
import toastService from "../../components/toastService";

function ScheduleMaintenanceModal({
  isOpen,
  scheduleDate,
  setScheduleDate,
  maintenanceDates = [],
  comment,
  setComment,
  onSubmit,
  onClose,
  loading = false,
}) {
  const [submitting, setSubmitting] = useState(false);
  const busy = loading || submitting;

  if (!isOpen) return null;

  // earliest selectable date = tomorrow (local time, YYYY-MM-DD)
  const t = new Date();
  t.setDate(t.getDate() + 1);
  const minDate = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setSubmitting(true);
    try {
      await onSubmit();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
      <div className="bg-white text-black rounded-[12px] w-full max-w-md shadow-lg overflow-hidden animate-fadeIn">
        {/* ================= HEADER ================= */}
        <div className="flex justify-between items-center bg-[#EBF5FA] px-5 py-3 border-b border-[#dbe9ef]">
          <h2 className="text-[20px] font-semibold text-[#3A3A3A]">
            Schedule Maintenance
          </h2>

          <button
            onClick={onClose}
            className="text-gray-500 text-xl font-bold hover:text-gray-700 transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* ================= FORM ================= */}
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          {/* DATE INPUT */}

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Select Maintenance Date
            </label>

            {/* calendar: any future date can be picked */}
            <input
              type="date"
              value={scheduleDate}
              min={minDate}
              onChange={(e) => setScheduleDate(e.target.value)}
              onClick={(e) => e.currentTarget.showPicker?.()}
              className="w-full h-[40px] border border-gray-300 rounded px-3 text-sm focus:outline-none focus:border-[#2DAFE6] cursor-pointer"
              required
            />

            {/* planned section maintenance dates as quick picks */}
            {maintenanceDates.length > 0 && (
              <div className="mt-2">
                <span className="text-xs text-gray-500">Planned dates for this section:</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {maintenanceDates.map((date) => (
                    <button
                      type="button"
                      key={date}
                      onClick={() => setScheduleDate(date)}
                      className={`text-xs px-2 py-1 rounded border cursor-pointer ${
                        scheduleDate === date
                          ? "bg-[#2DAFE6] text-white border-[#2DAFE6]"
                          : "bg-white text-[#27A5CC] border-[#2DAFE6]"
                      }`}
                    >
                      {date}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* COMMENT */}
          <CustomInput
            label="Reason"
            placeholder="Enter reason for scheduled maintenance"
            type="text"
            name="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          {/* ================= FOOTER ================= */}
          <div className="flex justify-end gap-3 mt-4">
            <CustomButton
              type="button"
              onClick={onClose}
              className="w-[100px] h-[40px] !text-[#27A5CC] bg-white border !border-[#2DAFE6] text-sm"
            >
              Cancel
            </CustomButton>

            <CustomButton
              type="submit"
              disabled={!scheduleDate || busy}
              className="w-[140px] h-[40px] bg-[#2DAFE6] text-sm"
            >
              {busy && (
                <span className="inline-block w-4 h-4 mr-2 align-middle border-2 border-white border-t-transparent rounded-full animate-spin" />
              )}
              {busy ? "Confirming..." : "Confirm"}
            </CustomButton>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ScheduleMaintenanceModal;
