
import CustomButton from "../../common/custom/CustomButton";
import CustomInput from "../../common/custom/CustomInput";

function RoverScheduleMaintenanceModal({
  isOpen,
  scheduleDate,
  setScheduleDate,
  comment,
  setComment,
  onSubmit,
  onClose,
  loading = false,
}) {
  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
      <div className="bg-white text-black rounded-[12px] w-full max-w-md shadow-lg overflow-hidden animate-fadeIn">
        {/* ================= HEADER ================= */}
        <div className="flex justify-between items-center bg-[#EBF5FA] px-5 py-3 border-b border-[#dbe9ef]">
          <h2 className="text-[20px] font-semibold text-[#3A3A3A]">
            Rover Schedule Maintenance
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
            <input
              type="date"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
              className="w-full h-[40px] border border-gray-300 rounded px-3 text-sm focus:outline-none focus:border-[#2DAFE6]"
              required
            />
          </div>

          {/* COMMENT INPUT */}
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
              disabled={!scheduleDate || loading}
              className="w-[140px] h-[40px] bg-[#2DAFE6] text-sm"
            >
              {loading ? "Confirming..." : "Confirm"}
            </CustomButton>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RoverScheduleMaintenanceModal;
