import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import RoverGrid from "./RoverGrid";
import RoverTable from "./RoverTable";

import { GridViewIcon, ListViewIcon } from "../../assets/icons/RoverIcons";
import { fetchRoverData } from "../../features/rover/roverSlice";

import PageHeader from "../../components/PageHeader";
import ShiftInfo from "../../components/ShiftInfo";
import Spinner from "../../components/Spinner";

import { DoubleLeftIcon } from "../../assets/icons/TableIcons";
import { DoubleRightIcon } from "../../assets/icons/TableIcons";
import { SingleLeftIcon } from "../../assets/icons/TableIcons";
import { SingleRightIcon } from "../../assets/icons/TableIcons";

function RoverData({ isSidebarOpen }) {
  const dispatch = useDispatch();

  //  READ DATA FROM REDUX (IMPORTANT FIX)
  const { roverData, loading } = useSelector((state) => state.roverData);

  const [showRoverTable, setShowRoverTable] = useState(false);
  const [showGrid, setShowGrid] = useState(true);

  // toggle
  const [viewType, setViewType] = useState("before"); // before | after

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const cardsPerPage = 9; // 3x3 grid perfect for your layout

  //  FETCH DATA VIA REDUX
  useEffect(() => {
    dispatch(fetchRoverData());
  }, [dispatch]);

  /* ================= DATA LOGIC (UNCHANGED) ================= */

  const gridData =
    viewType === "before"
      ? roverData.filter((d) => d.status?.toLowerCase() !== "resolved")
      : roverData;

  useEffect(() => {
    setCurrentPage(1);
  }, [viewType, roverData]);

  // Pagination Logic
  const indexOfLast = currentPage * cardsPerPage;
  const indexOfFirst = indexOfLast - cardsPerPage;
  const currentCards = gridData.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(gridData.length / cardsPerPage);

  /* ================= HANDLERS ================= */
  const handleGrid = () => {
    setShowGrid(true);
    setShowRoverTable(false);
  };

  const handleTable = () => {
    setShowRoverTable(true);
    setShowGrid(false);
  };

  const sidebarWidthOpen = "5rem";
  const sidebarWidthClosed = "1rem";

  return (
    <div
      className="relative flex flex-col transition-all duration-300"
      style={{
        // minHeight: "100vh",
        width: isSidebarOpen
          ? `calc(100% - ${sidebarWidthOpen})`
          : `calc(100% - ${sidebarWidthClosed})`,
        marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
        padding: "1.2rem 1.5rem",
        overflowX: "hidden",
        //overflow: "hidden", // 🔥 IMPORTANT
      }}
    >
      {/* ===== PAGE HEADER ===== */}
      <PageHeader mainTitle="Analytics" subTitle="Rover Data" />

      {/* ===== SHIFT INFO ===== */}
      <ShiftInfo />

      {/* ================= BEFORE / AFTER TOGGLE ================= */}
      <div className="flex items-center w-full mt-4 mb-3 ">
        <div
          className="flex items-center bg-[#E5F4FF] rounded-[14px] p-2"
          style={{ width: 439, height: 56 }}
        >
          <button
            onClick={() => setViewType("before")}
            className={`flex items-center justify-center rounded-[12px] px-[10px] py-[8px]
              font-urbanist font-semibold text-[20px] transition-all font-urbanist cursor-pointer
              ${
                viewType === "before"
                  ? "bg-white text-[#2DAFE6]"
                  : "text-[#6B7280]"
              }`}
            style={{ width: 205, height: 40 }}
          >
            Before Maintenance
          </button>

          <button
            onClick={() => setViewType("after")}
            className={`flex items-center justify-center rounded-[12px] px-[10px] py-[8px]
              font-urbanist font-semibold text-[20px] transition-all font-urbanist cursor-pointer
              ${
                viewType === "after"
                  ? "bg-white text-[#2DAFE6]"
                  : "text-[#6B7280]"
              }`}
            style={{ width: 205, height: 40 }}
          >
            After Maintenance
          </button>
        </div>

        <div className="flex items-center justify-end w-full mb-4">
          <div className="flex items-center gap-[0.75rem]">
            {/* GRID ICON */}
            <button
              onClick={handleGrid}
              className={`w-[2.25rem] h-[2.25rem] flex items-center justify-center rounded-[0.5rem] shadow-sm transition-all cursor-pointer
        ${
          showGrid
            ? "bg-[#2DAFE6] text-white"
            : "bg-white text-[#212121] border border-[#E0E0E0]"
        }`}
            >
              <GridViewIcon className="w-[1.25rem] h-[1.25rem]" />
            </button>

            {/* TABLE ICON */}
            <button
              onClick={handleTable}
              className={`w-[2.25rem] h-[2.25rem] flex items-center justify-center rounded-[0.5rem] shadow-sm transition-all cursor-pointer
        ${
          showRoverTable
            ? "bg-[#2DAFE6] text-white"
            : "bg-white text-[#212121] border border-[#E0E0E0]"
        }`}
            >
              <ListViewIcon className="w-[1.25rem] h-[1.25rem]" />
            </button>
          </div>
        </div>
      </div>

      {/* ================= CONTENT ================= */}

      {/* ================= CONTENT ================= */}

      <div className="flex flex-col h-[calc(100vh-195px)] text-gray-800">
        {/* SCROLLABLE AREA */}
        <div
          className={`flex-1 p-4 ${
            showRoverTable ? "overflow-hidden" : "overflow-y-auto"
          }`}
        >
          {loading ? (
            <Spinner />
          ) : showRoverTable ? (
            <RoverTable data={gridData} viewType={viewType} />
          ) : (
            <RoverGrid data={currentCards} viewType={viewType} />
          )}
        </div>

        {/* PAGINATION OUTSIDE SCROLL */}
        {!showRoverTable && totalPages > 1 && (
          <div className="px-6 py-2 ">
            <div className="flex flex-col sm:flex-row items-center justify-between text-sm text-gray-600 gap-3">
              {/* LEFT SIDE */}
              <div>
                Showing {currentCards.length} of {gridData.length}
              </div>

              {/* RIGHT SIDE */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
                >
                  <DoubleLeftIcon className="h-4 w-4" />
                </button>

                <button
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
                >
                  <SingleLeftIcon className="h-4 w-4" />
                </button>

                <span className="px-3 font-medium text-gray-700">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
                >
                  <SingleRightIcon className="h-4 w-4" />
                </button>

                <button
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
                >
                  <DoubleRightIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default RoverData;


// feb-13
// import { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";

// import RoverGrid from "./RoverGrid";
// import RoverTable from "./RoverTable";

// import { GridViewIcon, ListViewIcon } from "../../assets/icons/RoverIcons";
// import { fetchRoverData } from "../../features/rover/roverSlice";

// import PageHeader from "../../components/PageHeader";
// import ShiftInfo from "../../components/ShiftInfo";
// import Spinner from "../../components/Spinner";

// function RoverData({ isSidebarOpen }) {
//   const dispatch = useDispatch();

//   //  READ DATA FROM REDUX (IMPORTANT FIX)
//   const { roverData, loading } = useSelector((state) => state.roverData);

//   const [showRoverTable, setShowRoverTable] = useState(false);
//   const [showGrid, setShowGrid] = useState(true);

//   // toggle
//   const [viewType, setViewType] = useState("before"); // before | after

//   //  FETCH DATA VIA REDUX
//   useEffect(() => {
//     dispatch(fetchRoverData());
//   }, [dispatch]);

//   /* ================= DATA LOGIC (UNCHANGED) ================= */

//   const gridData =
//     viewType === "before"
//       ? roverData.filter((d) => d.status?.toLowerCase() !== "resolved")
//       : roverData;

//   /* ================= HANDLERS ================= */
//   const handleGrid = () => {
//     setShowGrid(true);
//     setShowRoverTable(false);
//   };

//   const handleTable = () => {
//     setShowRoverTable(true);
//     setShowGrid(false);
//   };

//   const sidebarWidthOpen = "5rem";
//   const sidebarWidthClosed = "1rem";

//   return (
//     <div
//       className="relative flex flex-col transition-all duration-300"
//       style={{
//         // minHeight: "100vh",
//         width: isSidebarOpen
//           ? `calc(100% - ${sidebarWidthOpen})`
//           : `calc(100% - ${sidebarWidthClosed})`,
//         marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
//         padding: "1.2rem 1.5rem",
//         overflowX: "hidden",
//         //overflow: "hidden", // 🔥 IMPORTANT
//       }}
//     >
//       {/* ===== PAGE HEADER ===== */}
//       <PageHeader mainTitle="Analytics" subTitle="Rover Data" />

//       {/* ===== SHIFT INFO ===== */}
//       <ShiftInfo />

//       {/* ================= BEFORE / AFTER TOGGLE ================= */}
//       <div className="flex items-center w-full mt-4 mb-3 ">
//         <div
//           className="flex items-center bg-[#E5F4FF] rounded-[14px] p-2"
//           style={{ width: 439, height: 56 }}
//         >
//           <button
//             onClick={() => setViewType("before")}
//             className={`flex items-center justify-center rounded-[12px] px-[10px] py-[8px]
//               font-urbanist font-semibold text-[20px] transition-all font-urbanist cursor-pointer
//               ${
//                 viewType === "before"
//                   ? "bg-white text-[#2DAFE6]"
//                   : "text-[#6B7280]"
//               }`}
//             style={{ width: 205, height: 40 }}
//           >
//             Before Maintenance
//           </button>

//           <button
//             onClick={() => setViewType("after")}
//             className={`flex items-center justify-center rounded-[12px] px-[10px] py-[8px]
//               font-urbanist font-semibold text-[20px] transition-all font-urbanist cursor-pointer
//               ${
//                 viewType === "after"
//                   ? "bg-white text-[#2DAFE6]"
//                   : "text-[#6B7280]"
//               }`}
//             style={{ width: 205, height: 40 }}
//           >
//             After Maintenance
//           </button>
//         </div>

//         <div className="flex items-center justify-end w-full mb-4">
//           <div className="flex items-center gap-[0.75rem]">
//             {/* GRID ICON */}
//             <button
//               onClick={handleGrid}
//               className={`w-[2.25rem] h-[2.25rem] flex items-center justify-center rounded-[0.5rem] shadow-sm transition-all cursor-pointer
//         ${
//           showGrid
//             ? "bg-[#2DAFE6] text-white"
//             : "bg-white text-[#212121] border border-[#E0E0E0]"
//         }`}
//             >
//               <GridViewIcon className="w-[1.25rem] h-[1.25rem]" />
//             </button>

//             {/* TABLE ICON */}
//             <button
//               onClick={handleTable}
//               className={`w-[2.25rem] h-[2.25rem] flex items-center justify-center rounded-[0.5rem] shadow-sm transition-all cursor-pointer
//         ${
//           showRoverTable
//             ? "bg-[#2DAFE6] text-white"
//             : "bg-white text-[#212121] border border-[#E0E0E0]"
//         }`}
//             >
//               <ListViewIcon className="w-[1.25rem] h-[1.25rem]" />
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* ================= CONTENT ================= */}

//       <div
//         className={`
//     h-[calc(100vh-195px)] text-gray-800 p-4
//     ${showRoverTable ? "overflow-hidden" : "overflow-y-auto"}
//   `}
//       >
//         {loading ? (
//           <Spinner />
//         ) : showRoverTable ? (
//           <RoverTable data={gridData} viewType={viewType} />
//         ) : (
//           <RoverGrid data={gridData} viewType={viewType} />
//         )}
//       </div>
//     </div>
//   );
// }

// export default RoverData;

/// 24-jan wfh

// import { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";

// import RoverGrid from "./RoverGrid";
// import RoverTable from "./RoverTable";

// import { GridViewIcon, ListViewIcon } from "../../assets/icons/RoverIcons";
// import { fetchRoverData } from "../../features/rover/roverSlice";

// import PageHeader from "../../components/PageHeader";
// import ShiftInfo from "../../components/ShiftInfo";
// import Spinner from "../../components/Spinner";

// function RoverData({ isSidebarOpen }) {
//   const dispatch = useDispatch();

//   //  READ DATA FROM REDUX (IMPORTANT FIX)
//   const { roverData, loading } = useSelector((state) => state.roverData);

//   const [showRoverTable, setShowRoverTable] = useState(false);
//   const [showGrid, setShowGrid] = useState(true);

//   // toggle
//   const [viewType, setViewType] = useState("before"); // before | after

//   //  FETCH DATA VIA REDUX
//   useEffect(() => {
//     dispatch(fetchRoverData());
//   }, [dispatch]);

//   /* ================= DATA LOGIC (UNCHANGED) ================= */

//   const gridData =
//     viewType === "before"
//       ? roverData.filter((d) => d.status?.toLowerCase() !== "resolved")
//       : roverData;

//   /* ================= HANDLERS ================= */
//   const handleGrid = () => {
//     setShowGrid(true);
//     setShowRoverTable(false);
//   };

//   const handleTable = () => {
//     setShowRoverTable(true);
//     setShowGrid(false);
//   };

//   const sidebarWidthOpen = "5rem";
//   const sidebarWidthClosed = "1rem";

//   return (
//     <div
//       className="relative flex flex-col transition-all duration-300"
//       style={{
//         // minHeight: "100vh",
//         width: isSidebarOpen
//           ? `calc(100% - ${sidebarWidthOpen})`
//           : `calc(100% - ${sidebarWidthClosed})`,
//         marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
//         padding: "1.2rem 1.5rem",
//         overflowX: "hidden",
//         //overflow: "hidden", // 🔥 IMPORTANT
//       }}
//     >
//       {/* ===== PAGE HEADER ===== */}
//       <PageHeader mainTitle="Analytics" subTitle="Rover Data" />

//       {/* ===== SHIFT INFO ===== */}
//       <ShiftInfo />

//       {/* ================= BEFORE / AFTER TOGGLE ================= */}
//       <div className="flex items-center w-full mt-4 mb-3 ">
//         <div
//           className="flex items-center bg-[#E5F4FF] rounded-[14px] p-2"
//           style={{ width: 439, height: 56 }}
//         >
//           <button
//             onClick={() => setViewType("before")}
//             className={`flex items-center justify-center rounded-[12px] px-[10px] py-[8px]
//               font-urbanist font-semibold text-[20px] transition-all font-urbanist cursor-pointer
//               ${
//                 viewType === "before"
//                   ? "bg-white text-[#2DAFE6]"
//                   : "text-[#6B7280]"
//               }`}
//             style={{ width: 205, height: 40 }}
//           >
//             Before Maintenance
//           </button>

//           <button
//             onClick={() => setViewType("after")}
//             className={`flex items-center justify-center rounded-[12px] px-[10px] py-[8px]
//               font-urbanist font-semibold text-[20px] transition-all font-urbanist cursor-pointer
//               ${
//                 viewType === "after"
//                   ? "bg-white text-[#2DAFE6]"
//                   : "text-[#6B7280]"
//               }`}
//             style={{ width: 205, height: 40 }}
//           >
//             After Maintenance
//           </button>
//         </div>

//         <div className="flex items-center justify-end w-full mb-4">
//           <div className="flex items-center gap-[0.75rem]">
//             {/* GRID ICON */}
//             <button
//               onClick={handleGrid}
//               className={`w-[2.25rem] h-[2.25rem] flex items-center justify-center rounded-[0.5rem] shadow-sm transition-all cursor-pointer
//         ${
//           showGrid
//             ? "bg-[#2DAFE6] text-white"
//             : "bg-white text-[#212121] border border-[#E0E0E0]"
//         }`}
//             >
//               <GridViewIcon className="w-[1.25rem] h-[1.25rem]" />
//             </button>

//             {/* TABLE ICON */}
//             <button
//               onClick={handleTable}
//               className={`w-[2.25rem] h-[2.25rem] flex items-center justify-center rounded-[0.5rem] shadow-sm transition-all cursor-pointer
//         ${
//           showRoverTable
//             ? "bg-[#2DAFE6] text-white"
//             : "bg-white text-[#212121] border border-[#E0E0E0]"
//         }`}
//             >
//               <ListViewIcon className="w-[1.25rem] h-[1.25rem]" />
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* ================= CONTENT ================= */}
//       {/* h-[100vh] */}
//       <div className=" overflow-y-auto h-[calc(100vh-195px)] text-gray-800 p-4">
//         {loading ? (
//           <Spinner />
//         ) : showRoverTable ? (
//           <RoverTable data={gridData} viewType={viewType} />
//         ) : (
//           <RoverGrid data={gridData} viewType={viewType} />
//         )}
//       </div>

//         {/* this is correct but just comment for proper layout  */}
//       {/* <div className=" overflow-y-auto  ">
//         <div className="  h-[calc(100vh-230px)] p-4">
//           {loading ? (
//             <Spinner />
//           ) : showRoverTable ? (
//             <RoverTable data={gridData} viewType={viewType} />
//           ) : (
//             <RoverGrid data={gridData} viewType={viewType} />
//           )}
//         </div>
//       </div> */}

//     </div>
//   );
// }

// export default RoverData;
