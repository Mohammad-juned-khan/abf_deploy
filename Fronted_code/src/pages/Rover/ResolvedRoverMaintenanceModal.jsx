function ResolvedRoverMaintenanceModal({
  isOpen,
  status,
  remarks,
  setRemarks,
  onConfirm,
  onClose,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="w-[380px] bg-white rounded-[14px] shadow-[0_8px_30px_rgba(0,0,0,0.12)] overflow-hidden">
        {/* ================= HEADER ================= */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#EBF5FA] border-b border-[#DDECF3]">
          <h2 className="text-[18px] font-semibold text-[#212121]">
            Resolve Rover Maintenance
          </h2>

          <button
            onClick={onClose}
            className="text-[20px] text-[#6B7280] hover:text-[#212121] transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* ================= BODY ================= */}
        <div className="px-5 py-4 space-y-4">
          {/* STATUS */}
          <div>
            <label className="block text-[13px] font-medium text-[#4A4A4A] mb-1">
              Status
            </label>

            <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#17974B26] text-[#0D9E00] text-[13px] font-semibold">
              Resolved
            </div>
          </div>

          {/* REMARKS */}
          <div>
            <label className="block text-[13px] font-medium text-[#4A4A4A] mb-1">
              Remarks
            </label>

            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows={3}
              placeholder="Enter remarks"
              className="
                w-full resize-none rounded-[8px]
                border border-[#E0E0E0]
                px-3 py-2 text-[14px]
                focus:outline-none focus:ring-2 focus:ring-[#27A5CC]/40
                focus:border-[#27A5CC]
              "
            />
          </div>
        </div>

        {/* ================= FOOTER ================= */}
        <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-[#EAEAEA]">
          <button
            onClick={onClose}
            className="
              h-[36px] px-4 rounded-[8px]
              border border-[#D1D5DB]
              text-[#374151] text-[14px]
              hover:bg-[#F9FAFB]
              transition
            "
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            className="
              h-[36px] px-4 rounded-[8px]
              bg-[#16A34A] text-white text-[14px] font-medium
              hover:bg-[#15803D]
              transition
            "
          >
            Confirm Resolve
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResolvedRoverMaintenanceModal;
