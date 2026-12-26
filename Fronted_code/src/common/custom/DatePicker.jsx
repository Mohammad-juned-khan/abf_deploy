import { format } from "date-fns";
import { useEffect, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { CalenderIcon } from "../../assets/icons/HealthReportIcon";

export default function DatePicker({
  label,
  value,
  onChange,
  mode = "create", // 'create' | 'edit'
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const handleSelect = (day) => {
    onChange?.(day);
    setOpen(false);
  };

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // frezz logic

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const past30Days = new Date();
  past30Days.setDate(today.getDate() - 30);
  past30Days.setHours(0, 0, 0, 0);

  const disabledDates =
    mode === "reschedule"
      ? [{ before: today }] // today + future allowed
      : [
          { before: past30Days }, // too old
          { after: today }, // future blocked
        ];

  return (
    <div className="relative w-full" ref={ref}>
      {label && (
        <label className="block text-sm mb-1 font-urbanist font-medium text-[#3A3A3A]">
          {label}
        </label>
      )}

      {/* Selected date box */}
      <div
        className="
          w-full px-3 py-2
          border border-[#D1D5DB] 
          rounded-lg bg-white 
          flex justify-between items-center 
          cursor-pointer
          transition-all
          hover:border-[#2DAFE6]
        "
        onClick={() => setOpen(!open)}
      >
        <span className="text-[#444] font-urbanist text-[15px]">
          {value ? format(value, "dd-MM-yyyy") : "DD-MM-YYYY"}
        </span>

        <button
          type="button"
          className="
            p-2 rounded-md 
            hover:bg-gray-100 
            transition
          "
        >
          <CalenderIcon />
        </button>
      </div>

      {/* Calendar Popup */}
      {open && (
        <div
          className="
            absolute z-[9999]
            mt-2 p-3 
            bg-white 
            shadow-2xl 
            rounded-xl 
            border border-gray-200
            animate-fade-in
          "
        >
          <DayPicker
            mode="single"
            selected={value}
            onSelect={handleSelect}
            numberOfMonths={1}
            disabled={disabledDates}
            className="rdp-calendar-modern"
          />
        </div>
      )}

      {/* Custom styles to make it production-grade */}
      <style>{`
        .rdp-calendar-modern {
          --rdp-accent-color: #2DAFE6;
          --rdp-background-color: #EAF7FD;
          --rdp-accent-color-dark: #2DAFE6;
          --rdp-accent-color-light: #EAF7FD;
          padding: 8px;
        }

        .rdp-calendar-modern .rdp-caption {
          display: flex;
          justify-content: center;
          margin-bottom: 12px;
          font-family: Urbanist, sans-serif;
          font-weight: 600;
          font-size: 15px;
        }

        .rdp-calendar-modern .rdp-day {
          height: 36px;
          width: 36px;
          border-radius: 8px;
          font-family: Urbanist, sans-serif;
          transition: background 0.15s;
        }

        .rdp-calendar-modern .rdp-day:hover {
          background: #EAF7FD;
        }

        .rdp-calendar-modern .rdp-day_selected {
          background: #2DAFE6 !important;
          color: white !important;
        }

        .rdp-calendar-modern .rdp-day_today {
          border: 1px solid #2DAFE6 !important;
        }

        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.15s ease-out;
        }
      `}</style>
    </div>
  );
}
