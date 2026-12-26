import { lazy, Suspense } from "react";
import Dasboard_back from "../../assets/images/Dasboard_back.png";
import ShiftInfo from "../../components/ShiftInfo";

import PageHeader from "../../components/PageHeader";

// Lazy load chart components

const MaintenanceChart = lazy(
  () => import("../../pages/Charts/MaintenaceChart"),
);
const DetectionChart = lazy(() => import("../../pages/Charts/DetectionChart"));
const LocationChart = lazy(() => import("../../pages/Charts/LocationChart"));
function Dashboard({ isSidebarOpen }) {
  const sidebarWidthOpen = "5rem";
  const sidebarWidthClosed = "1rem";
  return (
    // <div className="h-[100vh] flex flex-col text-gray-800 p-[0.5vw] overflow-auto font-urbanist">

    <div
      className="
        relative flex flex-col
        transition-all duration-300 ease-in-out
        overflow-hidden
        font-urbanist
        w-full max-w-[1900px]
        mx-auto
        px-4 md:px-6 lg:px-8
        pt-4 md:pt-4
        space-y-1
      "
      style={{
        height: "100vh",
        marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
      }}
    >
      {/* ===== PAGE HEADER ===== */}
      <PageHeader mainTitle="Dashboard" />
      {/* ===== SHIFT INFO ===== */}
      <ShiftInfo />

      {/* ===== STATS BOX ===== */}
      <div
        className="grid grid-cols-1 md:grid-cols-3 gap-[1rem] p-[1rem] rounded-2xl mt-[0.5rem] font-urbanist"
        style={{
          backgroundImage: `url(${Dasboard_back})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {[
          { title: "Number of Defects", value: 6 },
          { title: "Under Maintenance", value: 6 },
          { title: "After Maintenance", value: 6 },
        ].map((item, i) => (
          <div
            key={i}
            className="flex flex-col justify-between bg-[#D9F3F9]/80 rounded-2xl shadow-md hover:shadow-xl px-[1.2rem] py-[1rem] transition-all duration-300 ease-in-out backdrop-blur-sm border border-white"
          >
            <span className="text-[0.95rem] font-medium text-[#4A4A4A]">
              Total
            </span>
            <div className="flex items-center justify-between mt-[0.4rem]">
              <span className="text-[1.3rem] font-semibold text-[#212121]">
                {item.title}
              </span>
              <span className="text-[1.2rem] font-bold text-[#131313] bg-white rounded-lg px-[1rem] py-[0.5rem] shadow-sm">
                {item.value}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ===== TITLE ===== */}
      <div className="mt-[0.8vw] font-urbanist">
        <div className="text-[#30ABE2] font-bold text-[1.6vw]">
          Anode Baking Furnace Defects
        </div>
      </div>

      {/* ===== CHARTS ===== */}
      <div className="grid grid-cols-3 gap-[1vw] mt-[0.5rem]">
        <div className="rounded-2xl bg-white shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center h-[30vh]">
          <Suspense fallback={<div>Loading chart...</div>}>
            <LocationChart />
          </Suspense>
        </div>

        <div className="rounded-2xl bg-white shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center h-[30vh]">
          <Suspense fallback={<div>Loading chart...</div>}>
            <DetectionChart />
          </Suspense>
        </div>

        <div className="rounded-2xl bg-white shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-between h-[30vh] px-[1vw]">
          <Suspense fallback={<div>Loading chart...</div>}>
            <MaintenanceChart />
          </Suspense>

          <div className="flex mt-[3rem] flex-col justify-center gap-2 text-gray-800 w-full md:w-[60%] font-urbanist text-[0.9rem] md:text-[1rem]  whitespace-nowrap">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-black text-sm">55 |</span>
              <div className="w-[18px] h-[18px] bg-[#2480C3] rounded-md"></div>
              <span className="font-semibold text-[#4A4A4A]  whitespace-nowrap">
                In Maintenance
              </span>
            </div>

            <div className="flex items-center gap-2  whitespace-nowrap">
              <span className="font-semibold text-black text-sm">45 |</span>
              <div className="w-[18px] h-[18px] bg-[#30ABE2] rounded-md"></div>
              <span className="font-semibold text-[#4A4A4A]  whitespace-nowrap">
                Resolved
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ===== TRENDS SECTION ===== */}

      <div className="grid grid-cols-3 gap-[1vw] mt-[1vw]">
        {["Defect Trends", "Maintenance Trends", "Performance"].map(
          (title, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl p-[1.2vw] flex flex-col justify-between h-[30vh] transition-all duration-300 ease-in-out border border-[#EAF6FE]"
            >
              <div className="flex items-center justify-between mb-[0.5vw]">
                <span className="font-semibold text-[1rem] text-[#212121]">
                  {title}
                </span>
              </div>

              <div className="flex-1 flex items-center justify-center text-gray-400 text-[0.9rem] font-medium">
                Graph / Content
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

export default Dashboard;


