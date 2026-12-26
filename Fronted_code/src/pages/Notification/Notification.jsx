import { useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader";
import ShiftInfo from "../../components/ShiftInfo";

import { AnodePacketStatus } from "../../Services/AnodeService/anodePacketService";
import Dasboard_back from "../../assets/images/Dasboard_back.png";

import {
  ActionRequiredIcon,
  BellIcon,
  CriticalIcon,
  UnreadIcon,
} from "../../assets/icons/NotificationIcon";

function Notification({ isSidebarOpen }) {
  const [statusData, setStatusData] = useState([]);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await AnodePacketStatus();

        const formatted = [
          {
            id: 1,
            label: "Total ",
            value: res.data.total_packets,
            icon: <BellIcon />,
          },
          {
            id: 2,
            label: "Unread",
            value: res.data.total_completed,
            icon: <UnreadIcon />,
          },
          {
            id: 3,
            label: "Critical",
            value: res.data.total_processing,
            icon: <CriticalIcon />,
          },
          {
            id: 4,
            label: "Action Required",
            value: res.data.total_error,
            icon: <ActionRequiredIcon />,
          },
        ];

        setStatusData(formatted);
      } catch (err) {
        console.error("Error fetching status:", err);
      }
    };

    fetchStatus();
  }, []);

  const sidebarWidthOpen = "5rem";
  const sidebarWidthClosed = "1rem";
  return (
    <div
      className="
        relative flex flex-col
        transition-all duration-300 ease-in-out
        overflow-x-hidden overflow-y-auto
        font-urbanist
        w-full max-w-[1900px]
        mx-auto
        px-4 md:px-6 lg:px-8
        pt-4 md:pt-6
        space-y-4
      "
      style={{
        height: "100vh",
        marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
      }}
    >
      {/* ===== PAGE HEADER ===== */}
      <PageHeader mainTitle="Notification" />

      {/* ===== SHIFT INFO ===== */}
      <ShiftInfo />

      {/* ===== STATS ===== */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-[0.75rem] p-[1rem] rounded-2xl mt-[0.5rem]"
        style={{
          backgroundImage: `url(${Dasboard_back})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {statusData.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-evenly bg-[#D9F3F9]/80  rounded-[0.875rem]
                   shadow-[0_4px_10px_rgba(45,175,230,0.2)] hover:shadow-[0_6px_14px_rgba(45,175,230,0.35)]
                   w-full max-w-[20rem] h-auto min-h-[5rem]
                   px-[1rem] py-[1rem] transition-all duration-300 backdrop-blur-sm border border-white "
          >
            {/* Label (Left aligned) */}
            <div className="text-[1rem] font-semibold text-[#4A4A4A] text-left truncate">
              {item.label}
            </div>

            {/* Value and Icon at opposite ends */}
            <div className="flex justify-between items-center w-full mt-[0.5rem]">
              <span className="text-[1.4rem] font-bold text-[#27A5CC] leading-none">
                {item.value}
              </span>
              <span className="flex items-center justify-center text-[#27A5CC] text-[1.4rem]">
                {item.icon}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Notification;
