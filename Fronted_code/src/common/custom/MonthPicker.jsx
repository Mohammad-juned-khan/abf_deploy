import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const MonthPicker = ({ value, onChange }) => {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [displayYear, setDisplayYear] = useState(
    value?.year ?? new Date().getFullYear(),
  );

  // Sync display year when value changes externally
  useEffect(() => {
    if (value?.year) {
      setDisplayYear(value.year);
    }
  }, [value?.year]);

  /* ================= OUTSIDE CLICK ================= */
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* ================= LABEL ================= */
  const selectedLabel =
    value && value.month !== undefined && value.month !== null
      ? `${MONTHS[value.month]} ${value.year}`
      : "Select month";

  /* ================= HANDLERS ================= */
  const handleSelectMonth = (monthIndex) => {
    onChange({ month: monthIndex, year: displayYear });
    setOpen(false);
  };

  const handleClear = () => {
    onChange(null);
    setOpen(false);
  };

  const handleThisMonth = () => {
    const now = new Date();
    onChange({ month: now.getMonth(), year: now.getFullYear() });
    setDisplayYear(now.getFullYear());
    setOpen(false);
  };

  const handlePrevYear = () => setDisplayYear((prev) => prev - 1);
  const handleNextYear = () => setDisplayYear((prev) => prev + 1);

  /* ================= RENDER ================= */
  return (
    <div className="relative" ref={ref}>
      {/* TRIGGER BUTTON */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`
          w-full h-10 px-4 py-2 flex items-center justify-between
          rounded-lg border text-sm font-medium transition-all ml-2
          ${
            open
              ? "border-blue-500 ring-2 ring-blue-200 bg-white"
              : "border-gray-300 hover:border-gray-400 bg-white"
          }
        `}
      >
        <span className={value ? "text-gray-900" : "text-gray-500"}>
          {selectedLabel}
        </span>
        <Calendar size={18} className="text-gray-500" />
      </button>

      {/* POPOVER */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 origin-top-right rounded-xl bg-white shadow-2xl border border-gray-200 overflow-hidden z-50">
          {/* HEADER - Year Navigation */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <button
              type="button"
              onClick={handlePrevYear}
              className="p-2 rounded-lg hover:bg-gray-100 transition"
            >
              <ChevronLeft size={18} className="text-gray-600" />
            </button>

            <h3 className="text-base font-semibold text-gray-900">
              {displayYear}
            </h3>

            <button
              type="button"
              onClick={handleNextYear}
              className="p-2 rounded-lg hover:bg-gray-100 transition"
            >
              <ChevronRight size={18} className="text-gray-600" />
            </button>
          </div>

          {/* MONTH GRID */}
          <div className="p-6 pt-4">
            <div className="grid grid-cols-3 gap-3">
              {MONTHS.map((month, idx) => {
                const isSelected =
                  value?.month === idx && value?.year === displayYear;

                return (
                  <button
                    key={month}
                    type="button"
                    onClick={() => handleSelectMonth(idx)}
                    className={`
                      h-12 text-sm font-medium rounded-lg transition-all
                      ${
                        isSelected
                          ? "bg-blue-600 text-white shadow-sm"
                          : "hover:bg-gray-100 text-gray-700"
                      }
                    `}
                  >
                    {month}
                  </button>
                );
              })}
            </div>
          </div>

          {/* FOOTER */}
          <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClear}
              className="text-sm font-medium text-gray-600 hover:text-gray-900 transition"
            >
              Clear
            </button>

            <button
              type="button"
              onClick={handleThisMonth}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 transition"
            >
              This month
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MonthPicker;
