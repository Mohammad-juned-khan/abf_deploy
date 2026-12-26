import { useEffect, useRef } from "react";
import CustomButton from "./CustomButton";
export default function CustomDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Delete Entry?",
  message = "Are you sure you want to delete this entry?",
}) {
  const modalRef = useRef(null);

  if (!isOpen) return null;

  // Close when clicked outside
  useEffect(() => {
    function handleOutsideClick(e) {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        onClose?.();
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [onClose]);

  return (
    <div
      className="
        fixed inset-0 z-50  
        bg-black/40 backdrop-blur-sm 
        flex justify-center items-start pt-20   
        animate-fadeIn
      "
    >
      <div
        ref={modalRef}
        className="
          bg-white w-[90%] sm:w-[360px] 
          rounded-xl 
          p-6 
          shadow-[0_8px_30px_rgba(0,0,0,0.15)] 
          border border-[#E5E7EB]
          animate-scaleIn
        "
      >
        {/* Title */}
        <h2
          className="
            text-[20px] font-semibold 
            text-[#1F2937] text-center mb-2
            font-urbanist
          "
        >
          {title}
        </h2>

        {/* Message */}
        <p
          className="
            text-center text-[#6B7280] 
            text-[15px] font-normal mb-6 font-urbanist
          "
        >
          {message}
        </p>

        <div className="flex justify-center gap-3">
          {/* Cancel Button */}
          <CustomButton
            onClick={onClose}
            className="
      px-5 py-2.5 rounded-lg 
      bg-[#F3F4F6] !text-[#374151]
      hover:bg-[#E5E7EB]
      shadow-sm font-urbanist font-medium
    "
          >
            Cancel
          </CustomButton>

          {/* Delete Button */}
          <CustomButton
            onClick={onConfirm}
            className="
      px-5 py-2.5 rounded-lg 
      bg-[#EF4444] text-white
      hover:bg-[#DC2626]
      shadow-sm font-urbanist font-medium
    "
          >
            Delete
          </CustomButton>
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }

        @keyframes scaleIn {
          from { 
            opacity: 0; 
            transform: scale(0.92); 
          }
          to { 
            opacity: 1; 
            transform: scale(1); 
          }
        }
        .animate-scaleIn {
          animation: scaleIn 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
    </div>
  );
}
