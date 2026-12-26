import { useEffect } from "react";
import { BsStopwatch, BsSun } from "react-icons/bs";
import { useDispatch, useSelector } from "react-redux";
import { fetchDashboardShiftInfo } from "../features/shiftInfo/shiftInfoSlice";

import { useState } from "react";

function ShiftInfo() {
  const dispatch = useDispatch();

  const { data, loading } = useSelector((state) => state.shiftInfo);

  const [currentTime, setCurrentTime] = useState("");

  /* ===== Live Clock ===== */
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();

      let hours = now.getHours();
      const minutes = now.getMinutes();
      const seconds = now.getSeconds();
      const ampm = hours >= 12 ? "PM" : "AM";

      hours = hours % 12 || 12;

      setCurrentTime(
        `${hours}:${String(minutes).padStart(2, "0")}:${String(
          seconds,
        ).padStart(2, "0")} ${ampm}`,
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    dispatch(fetchDashboardShiftInfo());
  }, [dispatch]);

  if (!data) return null;

  return (
    <div className="flex justify-between items-center bg-[#EAF6FE] rounded-[0.4rem] px-[2rem] py-[0.4rem] mt-[0.8rem] shadow-sm ">
      <h2 className="text-[1rem] font-semibold text-gray-800">Shift Time</h2>

      <div className="flex items-center gap-[0.6rem] text-[0.9rem] text-gray-700 ">
        <BsSun className="text-yellow-500" />

        {/* Shift name + timing */}
        <span>
          {data.shift_type} {data.shift_timing}
        </span>

        <span className="text-gray-400">|</span>

        {/* Date */}
        <span>{data.today_date}</span>

        <span className="text-gray-400">|</span>

        <BsStopwatch className="text-blue-500" />

        {/* Current time */}
        <div className="w-[4.9rem] text-right flex justify-center ">
          <p
            className="leading-tight font-urbanist"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {currentTime}
          </p>
        </div>
      </div>
    </div>
  );
}

export default ShiftInfo;
