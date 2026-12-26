import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const DateRangePicker = ({ value, onChange }) => {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);

  const [tempStart, setTempStart] = useState(
    value?.start_date ? new Date(value.start_date) : null,
  );
  const [tempEnd, setTempEnd] = useState(
    value?.end_date ? new Date(value.end_date) : null,
  );

  const [hoverDate, setHoverDate] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(tempStart || new Date());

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

  /* ================= DATE HELPERS ================= */
  const formatDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const isSameDay = (a, b) => a && b && a.toDateString() === b.toDateString();

  const isInRange = (day) => {
    if (!tempStart || !hoverDate) return false;
    const start = tempStart;
    const end = tempEnd || hoverDate;
    const min = start < end ? start : end;
    const max = start < end ? end : start;
    return day > min && day < max;
  };

  const isRangeStart = (day) => {
    if (!tempStart) return false;
    if (tempEnd)
      return isSameDay(day, tempStart < tempEnd ? tempStart : tempEnd);
    return isSameDay(day, tempStart);
  };

  const isRangeEnd = (day) => {
    if (!tempEnd && !hoverDate) return false;
    const end = tempEnd || hoverDate;
    if (tempStart) return isSameDay(day, tempStart < end ? end : tempStart);
    return false;
  };

  /* ================= CALENDAR DAYS ================= */
  const days = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const startingDayOfWeek = firstDayOfMonth.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const arr = [];
    for (let i = 0; i < startingDayOfWeek; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      arr.push(new Date(year, month, d));
    }
    return arr;
  }, [currentMonth]);

  /* ================= DATE SELECTION ================= */
  const handleDateClick = (day) => {
    if (!tempStart || (tempStart && tempEnd)) {
      setTempStart(day);
      setTempEnd(null);
      setHoverDate(null);
    } else {
      if (day < tempStart) {
        setTempEnd(tempStart);
        setTempStart(day);
      } else {
        setTempEnd(day);
      }
    }
  };

  /* ================= LABEL ================= */
  const label =
    tempStart && tempEnd
      ? `${formatDate(tempStart)} → ${formatDate(tempEnd)}`
      : "Select date range";

  /* ================= APPLY & CLEAR ================= */
  const handleApply = () => {
    if (!tempStart || !tempEnd) return;
    onChange({
      start_date: formatDate(tempStart),
      end_date: formatDate(tempEnd),
    });
    setOpen(false);
  };

  const handleClear = () => {
    setTempStart(null);
    setTempEnd(null);
    setHoverDate(null);
    onChange(null);
    setOpen(false);
  };

  /* ================= RENDER ================= */
  return (
    <div className="relative" ref={ref}>
      {/* TRIGGER BUTTON */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`
          w-full h-10 px-3.5 py-2 flex items-center justify-between
          rounded-lg border text-sm font-medium transition-all
          ${
            open
              ? "border-blue-500 ring-2 ring-blue-200 bg-white"
              : "border-gray-300 hover:border-gray-400 bg-white"
          }
        `}
      >
        <span
          className={tempStart && tempEnd ? "text-gray-900" : "text-gray-500"}
        >
          {label}
        </span>

        <div className="flex items-center gap-2 ml-3">
          {(tempStart || value) && (
            <X
              size={16}
              className="text-gray-400 hover:text-gray-600 transition"
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
            />
          )}
          <Calendar size={18} className="text-gray-500" />
        </div>
      </button>

      {/* POPOVER - Single-line header */}
      {open && (
        <div className="absolute right-0 mt-2 w-96 origin-top-right rounded-xl bg-white shadow-2xl border border-gray-200 overflow-hidden z-50">
          {/* SINGLE-LINE HEADER */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h3 className="text-base font-semibold text-gray-900 whitespace-nowrap">
              Select date range
            </h3>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setCurrentMonth(
                    new Date(
                      currentMonth.getFullYear(),
                      currentMonth.getMonth() - 1,
                    ),
                  )
                }
                className="p-1 rounded-lg hover:bg-gray-100 transition"
              >
                <ChevronLeft size={18} className="text-gray-600" />
              </button>

              <span className="text-base font-semibold text-gray-900 min-w-[100px] text-center">
                {currentMonth.toLocaleString("default", {
                  month: "long",
                  year: "numeric",
                })}
              </span>

              <button
                type="button"
                onClick={() =>
                  setCurrentMonth(
                    new Date(
                      currentMonth.getFullYear(),
                      currentMonth.getMonth() + 1,
                    ),
                  )
                }
                className="p-1 rounded-lg hover:bg-gray-100 transition"
              >
                <ChevronRight size={18} className="text-gray-600" />
              </button>
            </div>
          </div>

          {/* CALENDAR BODY */}
          <div className="px-6 pt-4 pb-3">
            <div className="grid grid-cols-7 mb-2">
              {DAYS.map((day) => (
                <div
                  key={day}
                  className="text-xs font-medium text-gray-500 text-center py-1.5"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {days.map((day, idx) => {
                if (!day) return <div key={idx} />;

                const isToday = isSameDay(day, new Date());
                const selectedStart = isRangeStart(day);
                const selectedEnd = isRangeEnd(day);
                const inRange = isInRange(day);
                const isSelected = selectedStart || selectedEnd;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleDateClick(day)}
                    onMouseEnter={() => !tempEnd && setHoverDate(day)}
                    onMouseLeave={() => !tempEnd && setHoverDate(null)}
                    className={`
                      relative h-11 text-sm font-medium rounded-lg transition-all
                      ${
                        isSelected
                          ? "bg-blue-600 text-white z-10 shadow-sm"
                          : inRange
                            ? "bg-blue-50 text-blue-700"
                            : "hover:bg-gray-100 text-gray-900"
                      }
                      ${
                        isToday && !isSelected
                          ? "ring-2 ring-blue-400 ring-inset"
                          : ""
                      }
                      ${selectedStart && tempEnd ? "rounded-l-lg" : ""}
                      ${selectedEnd && tempStart ? "rounded-r-lg" : ""}
                    `}
                  >
                    {day.getDate()}
                  </button>
                );
              })}
            </div>
          </div>

          {/* FOOTER */}
          <div className="flex items-center justify-between px-6 py-3.5 bg-gray-50 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClear}
              className="text-sm font-medium text-gray-600 hover:text-gray-900 transition"
            >
              Clear
            </button>

            <button
              type="button"
              disabled={!tempStart || !tempEnd}
              onClick={handleApply}
              className={`
                px-6 py-2 rounded-lg text-sm font-medium transition-all shadow-sm
                ${
                  tempStart && tempEnd
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }
              `}
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;
