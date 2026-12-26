import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { fetchFta } from "../../features/fta/ftaSlice";
import FtaGrid from "./FtaGrid";

import CustomButton from "../../common/custom/CustomButton";
import PageHeader from "../../components/PageHeader";
import Spinner from "../../components/Spinner";
import { GridViewIcon, ListViewIcon } from "../../assets/icons/RoverIcons";

import { DoubleLeftIcon } from "../../assets/icons/TableIcons";
import { DoubleRightIcon } from "../../assets/icons/TableIcons";
import { SingleLeftIcon } from "../../assets/icons/TableIcons";
import { SingleRightIcon } from "../../assets/icons/TableIcons";

import FtaTable from "./FtaTable";

const VITE_BASE_URL = import.meta.env.VITE_BASE_URL;


// this is for testing purpose for start and end detection 
// const VITE_BASE_URL_BTN = import.meta.env.VITE_BASE_URL_BTN;

function FtaData({ isSidebarOpen }) {
  const dispatch = useDispatch();
  const { ftaData, loading, error } = useSelector((state) => state.ftaData);

  // console.log("fetch fta data---", ftaData);

  const [mainView, setMainView] = useState("surveillance");
  const [viewType, setViewType] = useState("before");

  const [isDetectionRunning, setIsDetectionRunning] = useState(false);
  const [detectionLoading, setDetectionLoading] = useState(false);

  const [cameras, setCameras] = useState([]);
  const [cameraError, setCameraError] = useState(null);
  const [playingCameras, setPlayingCameras] = useState({});

  const [selectedFta, setSelectedFta] = useState("fta1");

  const [showFtaGrid, setShowFtaGrid] = useState(true);
  const [showFtaTable, setShowFtaTable] = useState(false);

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const cardsPerPage = 9; // 3x3 grid perfect for your layout

  const handleFtaGrid = () => {
    setShowFtaGrid(true);
    setShowFtaTable(false);
  };

  const handleFtaTable = () => {
    setShowFtaTable(true);
    setShowFtaGrid(false);
  };

  useEffect(() => {
    dispatch(fetchFta());
  }, [dispatch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [viewType]);

  useEffect(() => {
    const fetchCameras = async () => {
      try {
        const res = await fetch(`${VITE_BASE_URL}/api/fta/cameras`);
        if (!res.ok) throw new Error("Failed to load cameras");
        const data = await res.json();
        setCameras(data.cameras || []);
      } catch (err) {
        setCameraError(err.message);
      }
    };
    fetchCameras();
  }, []);

  const handlePlay = (index) => {
    setPlayingCameras((p) => ({ ...p, [index]: true }));
  };

  const handleStop = (index) => {
    setPlayingCameras((p) => ({ ...p, [index]: false }));
  };

  //ya shi ha 
  const handleDetectionToggle = async () => {
    try {
      setDetectionLoading(true);
      const endpoint = isDetectionRunning
        ? "/api/fta/pause-detection"
        : "/api/fta/start-detection";

      const res = await fetch(
        `${VITE_BASE_URL}${endpoint}?source=${selectedFta}`,
        { method: "POST" },
      );

      if (!res.ok) throw new Error("Detection failed");
      setIsDetectionRunning((p) => !p);
    } catch {
      alert("Detection toggle failed");
    } finally {
      setDetectionLoading(false);
    }
  };

  // this is second approach
  
  // const handleDetectionToggle = async () => {
  //   try {
  //     setDetectionLoading(true);
  //     const endpoint = isDetectionRunning
  //       ? "/api/fta/pause-detection"
  //       : "/api/fta/start-detection";

  //     const res = await fetch(
  //       `${VITE_BASE_URL}${endpoint}?source=${selectedFta}`,
  //       { method: "POST" },
  //     );

  //     if (!res.ok) throw new Error("Detection failed");
  //     setIsDetectionRunning((p) => !p);
  //   } catch {
  //     alert("Detection toggle failed");
  //   } finally {
  //     setDetectionLoading(false);
  //   }
  // };

  if (loading) {
    return (
      <div className="min-h-screen p-3">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500 p-4">Something went wrong</div>;
  }

  const gridData =
    viewType === "before"
      ? (ftaData || []).filter((d) => d.status?.toLowerCase() !== "resolved")
      : ftaData || [];

  // Pagination Logic
  const indexOfLast = currentPage * cardsPerPage;
  const indexOfFirst = indexOfLast - cardsPerPage;
  const currentCards = gridData.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(gridData.length / cardsPerPage);

  const sidebarWidthOpen = "5rem";
  const sidebarWidthClosed = "1rem";

  return (
    <div
      className="relative flex flex-col"
      style={{
        minHeight: "100vh",
        width: isSidebarOpen
          ? `calc(100% - ${sidebarWidthOpen})`
          : `calc(100% - ${sidebarWidthClosed})`,
        marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
        padding: "1.2rem 1.5rem",
      }}
    >
      <PageHeader mainTitle="Analytics" subTitle="Surveillance & FTA" />

      {/* MAIN TOGGLE */}

      {/* TOP BAR : MAIN + FTA VIEW TOGGLES */}
      <div className="flex items-center justify-between mt-4 mb-6">
        {/* LEFT : MAIN TOGGLE */}
        <div className="flex bg-[#E5F4FF] rounded-[14px] p-2">
          <button
            onClick={() => setMainView("surveillance")}
            className={`px-6 py-2 rounded-[12px] font-semibold transition
        ${
          mainView === "surveillance"
            ? "bg-white text-[#2DAFE6]"
            : "text-gray-500"
        }`}
          >
            Real-time Surveillance
          </button>

          <button
            onClick={() => setMainView("fta")}
            className={`px-6 py-2 rounded-[12px] font-semibold transition
        ${mainView === "fta" ? "bg-white text-[#2DAFE6]" : "text-gray-500"}`}
          >
            FTA Defects
          </button>
        </div>

        {/* RIGHT : BEFORE / AFTER (ONLY FOR FTA) */}

        {mainView === "fta" && (
          <div className="flex items-center gap-4">
            {/* BEFORE / AFTER TOGGLE */}
            <div className="flex bg-[#E5F4FF] rounded-[14px] p-2">
              {["before", "after"].map((v) => (
                <button
                  key={v}
                  onClick={() => setViewType(v)}
                  className={`px-6 py-2 rounded-[12px] font-semibold transition
            ${viewType === v ? "bg-white text-[#2DAFE6]" : "text-gray-500"}`}
                >
                  {v === "before" ? "Before Maintenance" : "After Maintenance"}
                </button>
              ))}
            </div>

            {/* GRID / LIST ICONS (FTA ONLY) */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleFtaGrid}
                className={`w-[2.25rem] h-[2.25rem] flex items-center justify-center
          rounded-[0.5rem] shadow-sm transition-all
          ${
            showFtaGrid
              ? "bg-[#2DAFE6] text-white"
              : "bg-white border border-[#E0E0E0]"
          }`}
              >
                <GridViewIcon className="w-[1.25rem] h-[1.25rem]" />
              </button>

              <button
                onClick={handleFtaTable}
                className={`w-[2.25rem] h-[2.25rem] flex items-center justify-center
          rounded-[0.5rem] shadow-sm transition-all
          ${
            showFtaTable
              ? "bg-[#2DAFE6] text-white"
              : "bg-white border border-[#E0E0E0]"
          }`}
              >
                <ListViewIcon className="w-[1.25rem] h-[1.25rem]" />
              </button>
            </div>
          </div>
        )}

        {/* START / PAUSE DETECTION (SURVEILLANCE ONLY) */}
        {mainView === "surveillance" && (
          <CustomButton
            onClick={handleDetectionToggle}
            disabled={detectionLoading}
            className={`h-[40px] w-[170px]
                ${isDetectionRunning ? "bg-[#E55353]" : "bg-[#27A5CC]"}`}
          >
            {isDetectionRunning ? "Pause Detection" : "Start Detection"}
          </CustomButton>
        )}
      </div>

      {/* SURVEILLANCE */}
      {mainView === "surveillance" && (
        <>
          {/* FTA RADIO */}
          <div className="flex gap-6 mb-4">
            {["fta1", "fta2"].map((fta) => (
              <label
                key={fta}
                className="flex items-center gap-2 cursor-pointer"
              >
                <input
                  type="radio"
                  name="fta"
                  value={fta}
                  checked={selectedFta === fta}
                  onChange={(e) => setSelectedFta(e.target.value)}
                />
                <span className="font-semibold text-sm uppercase">{fta}</span>
              </label>
            ))}
          </div>

          {/* 🎥 CAMERA GRID – STREAMING STYLE */}
          <div className="grid gap-8 grid-cols-1 md:grid-cols-2 xl:grid-cols-3 overflow-y-auto">
            {cameras.map((cam, index) => (
              <div
                key={index}
                className="group relative rounded-2xl overflow-hidden bg-black
                shadow-lg hover:shadow-xl transition-all duration-300"
              >
                {/* VIDEO */}
                <div className="relative w-full aspect-video bg-black">
                  {!playingCameras[index] && (
                    <button
                      onClick={() => handlePlay(index)}
                      className="absolute inset-0 flex flex-col items-center justify-center
                      bg-gradient-to-t from-black/90 via-black/60 to-black/40
                      text-white"
                    >
                      <div
                        className="w-16 h-16 rounded-full bg-white/20
                        flex items-center justify-center text-3xl
                        group-hover:scale-110 transition"
                      >
                        ▶
                      </div>
                      <span className="mt-3 text-sm tracking-wide">
                        Play Stream
                      </span>
                    </button>
                  )}

                  {playingCameras[index] && (
                    <>
                      <iframe
                        src={cam.stream_url}
                        className="absolute inset-0 w-full h-full"
                        allow="autoplay; fullscreen"
                        allowFullScreen
                        title={cam.camera_name}
                        style={{ border: "none",style:"none" }}
                      />

                      {/* TOP BAR */}
                      <div
                        className="absolute top-3 left-3 right-3
                        flex justify-between items-center
                        bg-black/50 backdrop-blur-md
                        px-3 py-1.5 rounded-xl"
                      >
                        <span className="text-xs text-white flex items-center gap-2">
                          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                          LIVE
                        </span>

                        <button
                          onClick={() => handleStop(index)}
                          className="w-8 h-8 rounded-full bg-white/20
                          text-white hover:bg-white/30 transition"
                        >
                          ❚❚
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* CAMERA NAME OVERLAY */}
                {/* <div
                  className="absolute bottom-0 w-full
                  bg-gradient-to-t from-black/90 to-transparent
                  px-4 py-3 text-white text-sm font-semibold tracking-wide"
                >
                  {cam.camera_name}
                </div> */}
              </div>
            ))}
          </div>
        </>
      )}

      {/* FTA VIEW */}
      {mainView === "fta" && (
        <div className="flex flex-col h-[calc(100vh-160px)]">
          {/* SCROLLABLE CONTENT */}
          <div className="flex-1 overflow-y-auto p-4">
            {showFtaTable ? (
              <FtaTable data={gridData} viewType={viewType} />
            ) : (
              <FtaGrid data={currentCards} viewType={viewType} />
            )}
          </div>

          {/* PAGINATION OUTSIDE SCROLL */}
          {!showFtaTable && totalPages > 1 && (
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
      )}
    </div>
  );
}

export default FtaData;

//feb-18
// import { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";

// import { fetchFta } from "../../features/fta/ftaSlice";
// import FtaGrid from "./FtaGrid";

// import CustomButton from "../../common/custom/CustomButton";
// import PageHeader from "../../components/PageHeader";
// import Spinner from "../../components/Spinner";
// import { GridViewIcon, ListViewIcon } from "../../assets/icons/RoverIcons";

// import FtaTable from "./FtaTable";

// const VITE_BASE_URL = import.meta.env.VITE_BASE_URL;

// function FtaData({ isSidebarOpen }) {
//   const dispatch = useDispatch();
//   const { ftaData, loading, error } = useSelector((state) => state.ftaData);

//   // console.log("fetch fta data---", ftaData);

//   const [mainView, setMainView] = useState("surveillance");
//   const [viewType, setViewType] = useState("before");

//   const [isDetectionRunning, setIsDetectionRunning] = useState(false);
//   const [detectionLoading, setDetectionLoading] = useState(false);

//   const [cameras, setCameras] = useState([]);
//   const [cameraError, setCameraError] = useState(null);
//   const [playingCameras, setPlayingCameras] = useState({});

//   const [selectedFta, setSelectedFta] = useState("fta1");

//   const [showFtaGrid, setShowFtaGrid] = useState(true);
//   const [showFtaTable, setShowFtaTable] = useState(false);

//   const handleFtaGrid = () => {
//     setShowFtaGrid(true);
//     setShowFtaTable(false);
//   };

//   const handleFtaTable = () => {
//     setShowFtaTable(true);
//     setShowFtaGrid(false);
//   };

//   useEffect(() => {
//     dispatch(fetchFta());
//   }, [dispatch]);

//   useEffect(() => {
//     const fetchCameras = async () => {
//       try {
//         const res = await fetch(`${VITE_BASE_URL}/api/cameras`);
//         if (!res.ok) throw new Error("Failed to load cameras");
//         const data = await res.json();
//         setCameras(data.cameras || []);
//       } catch (err) {
//         setCameraError(err.message);
//       }
//     };
//     fetchCameras();
//   }, []);

//   const handlePlay = (index) => {
//     setPlayingCameras((p) => ({ ...p, [index]: true }));
//   };

//   const handleStop = (index) => {
//     setPlayingCameras((p) => ({ ...p, [index]: false }));
//   };

//   const handleDetectionToggle = async () => {
//     try {
//       setDetectionLoading(true);
//       const endpoint = isDetectionRunning
//         ? "/api/sam/pause-detection"
//         : "/api/sam/start-detection";

//       const res = await fetch(
//         `${VITE_BASE_URL}${endpoint}?source=${selectedFta}`,
//         { method: "POST" },
//       );

//       if (!res.ok) throw new Error("Detection failed");
//       setIsDetectionRunning((p) => !p);
//     } catch {
//       alert("Detection toggle failed");
//     } finally {
//       setDetectionLoading(false);
//     }
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen p-3">
//         <Spinner />
//       </div>
//     );
//   }

//   if (error) {
//     return <div className="text-red-500 p-4">Something went wrong</div>;
//   }

//     const gridData =
//     viewType === "before"
//       ? (ftaData || []).filter((d) => d.status?.toLowerCase() !== "resolved")
//       : ftaData || [];

//   const sidebarWidthOpen = "5rem";
//   const sidebarWidthClosed = "1rem";

//   return (
//     <div
//       className="relative flex flex-col"
//       style={{
//         minHeight: "100vh",
//         width: isSidebarOpen
//           ? `calc(100% - ${sidebarWidthOpen})`
//           : `calc(100% - ${sidebarWidthClosed})`,
//         marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
//         padding: "1.2rem 1.5rem",
//       }}
//     >
//       <PageHeader mainTitle="Analytics" subTitle="Surveillance & FTA" />

//       {/* MAIN TOGGLE */}

//       {/* TOP BAR : MAIN + FTA VIEW TOGGLES */}
//       <div className="flex items-center justify-between mt-4 mb-6">
//         {/* LEFT : MAIN TOGGLE */}
//         <div className="flex bg-[#E5F4FF] rounded-[14px] p-2">
//           <button
//             onClick={() => setMainView("surveillance")}
//             className={`px-6 py-2 rounded-[12px] font-semibold transition
//         ${
//           mainView === "surveillance"
//             ? "bg-white text-[#2DAFE6]"
//             : "text-gray-500"
//         }`}
//           >
//             Real-time Surveillance
//           </button>

//           <button
//             onClick={() => setMainView("fta")}
//             className={`px-6 py-2 rounded-[12px] font-semibold transition
//         ${mainView === "fta" ? "bg-white text-[#2DAFE6]" : "text-gray-500"}`}
//           >
//             FTA Defects
//           </button>
//         </div>

//         {/* RIGHT : BEFORE / AFTER (ONLY FOR FTA) */}

//         {mainView === "fta" && (
//           <div className="flex items-center gap-4">
//             {/* BEFORE / AFTER TOGGLE */}
//             <div className="flex bg-[#E5F4FF] rounded-[14px] p-2">
//               {["before", "after"].map((v) => (
//                 <button
//                   key={v}
//                   onClick={() => setViewType(v)}
//                   className={`px-6 py-2 rounded-[12px] font-semibold transition
//             ${viewType === v ? "bg-white text-[#2DAFE6]" : "text-gray-500"}`}
//                 >
//                   {v === "before" ? "Before Maintenance" : "After Maintenance"}
//                 </button>
//               ))}
//             </div>

//             {/* GRID / LIST ICONS (FTA ONLY) */}
//             <div className="flex items-center gap-3">
//               <button
//                 onClick={handleFtaGrid}
//                 className={`w-[2.25rem] h-[2.25rem] flex items-center justify-center
//           rounded-[0.5rem] shadow-sm transition-all
//           ${
//             showFtaGrid
//               ? "bg-[#2DAFE6] text-white"
//               : "bg-white border border-[#E0E0E0]"
//           }`}
//               >
//                 <GridViewIcon className="w-[1.25rem] h-[1.25rem]" />
//               </button>

//               <button
//                 onClick={handleFtaTable}
//                 className={`w-[2.25rem] h-[2.25rem] flex items-center justify-center
//           rounded-[0.5rem] shadow-sm transition-all
//           ${
//             showFtaTable
//               ? "bg-[#2DAFE6] text-white"
//               : "bg-white border border-[#E0E0E0]"
//           }`}
//               >
//                 <ListViewIcon className="w-[1.25rem] h-[1.25rem]" />
//               </button>
//             </div>
//           </div>
//         )}

//         {/* START / PAUSE DETECTION (SURVEILLANCE ONLY) */}
//         {mainView === "surveillance" && (
//           <CustomButton
//             onClick={handleDetectionToggle}
//             disabled={detectionLoading}
//             className={`h-[40px] w-[170px]
//                 ${isDetectionRunning ? "bg-[#E55353]" : "bg-[#27A5CC]"}`}
//           >
//             {isDetectionRunning ? "Pause Detection" : "Start Detection"}
//           </CustomButton>
//         )}
//       </div>

//       {/* SURVEILLANCE */}
//       {mainView === "surveillance" && (
//         <>
//           {/* FTA RADIO */}
//           <div className="flex gap-6 mb-4">
//             {["fta1", "fta2"].map((fta) => (
//               <label
//                 key={fta}
//                 className="flex items-center gap-2 cursor-pointer"
//               >
//                 <input
//                   type="radio"
//                   name="fta"
//                   value={fta}
//                   checked={selectedFta === fta}
//                   onChange={(e) => setSelectedFta(e.target.value)}
//                 />
//                 <span className="font-semibold text-sm uppercase">{fta}</span>
//               </label>
//             ))}
//           </div>

//           {/* 🎥 CAMERA GRID – STREAMING STYLE */}
//           <div className="grid gap-8 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
//             {cameras.map((cam, index) => (
//               <div
//                 key={index}
//                 className="group relative rounded-2xl overflow-hidden bg-black
//                 shadow-lg hover:shadow-2xl transition-all duration-300"
//               >
//                 {/* VIDEO */}
//                 <div className="relative w-full aspect-video bg-black">
//                   {!playingCameras[index] && (
//                     <button
//                       onClick={() => handlePlay(index)}
//                       className="absolute inset-0 flex flex-col items-center justify-center
//                       bg-gradient-to-t from-black/90 via-black/60 to-black/40
//                       text-white"
//                     >
//                       <div
//                         className="w-16 h-16 rounded-full bg-white/20
//                         flex items-center justify-center text-3xl
//                         group-hover:scale-110 transition"
//                       >
//                         ▶
//                       </div>
//                       <span className="mt-3 text-sm tracking-wide">
//                         Play Stream
//                       </span>
//                     </button>
//                   )}

//                   {playingCameras[index] && (
//                     <>
//                       <iframe
//                         src={cam.stream_url}
//                         className="absolute inset-0 w-full h-full"
//                         allow="autoplay; fullscreen"
//                         allowFullScreen
//                         title={cam.camera_name}
//                         style={{ border: "none" }}
//                       />

//                       {/* TOP BAR */}
//                       <div
//                         className="absolute top-3 left-3 right-3
//                         flex justify-between items-center
//                         bg-black/50 backdrop-blur-md
//                         px-3 py-1.5 rounded-xl"
//                       >
//                         <span className="text-xs text-white flex items-center gap-2">
//                           <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
//                           LIVE
//                         </span>

//                         <button
//                           onClick={() => handleStop(index)}
//                           className="w-8 h-8 rounded-full bg-white/20
//                           text-white hover:bg-white/30 transition"
//                         >
//                           ❚❚
//                         </button>
//                       </div>
//                     </>
//                   )}
//                 </div>

//                 {/* CAMERA NAME OVERLAY */}
//                 <div
//                   className="absolute bottom-0 w-full
//                   bg-gradient-to-t from-black/90 to-transparent
//                   px-4 py-3 text-white text-sm font-semibold tracking-wide"
//                 >
//                   {cam.camera_name}
//                 </div>
//               </div>
//             ))}
//           </div>
//         </>
//       )}

//       {/* FTA VIEW */}
//       {mainView === "fta" && (
//         //220px
//         <div className="h-[calc(100vh-220px)] p-4 overflow-y-auto">
//           {/* <FtaGrid data={ftaData || []} viewType={viewType} /> */}

//           {showFtaTable ? (
//             <FtaTable data={gridData} viewType={viewType} />
//           ) : (
//             <FtaGrid data={gridData} viewType={viewType} />
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

// export default FtaData;

//9-feb
// import { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";

// import { fetchFta } from "../../features/fta/ftaSlice";
// import FtaGrid from "./FtaGrid";

// import CustomButton from "../../common/custom/CustomButton";
// import PageHeader from "../../components/PageHeader";
// import Spinner from "../../components/Spinner";

// const VITE_BASE_URL = import.meta.env.VITE_BASE_URL;

// function FtaData({ isSidebarOpen }) {
//   const dispatch = useDispatch();
//   const { ftaData, loading, error } = useSelector((state) => state.ftaData);

//   console.log("fetch fta data---",ftaData)

//   const [mainView, setMainView] = useState("surveillance");
//   const [viewType, setViewType] = useState("before");

//   const [isDetectionRunning, setIsDetectionRunning] = useState(false);
//   const [detectionLoading, setDetectionLoading] = useState(false);

//   const [cameras, setCameras] = useState([]);
//   const [cameraError, setCameraError] = useState(null);
//   const [playingCameras, setPlayingCameras] = useState({});

//   const [selectedFta, setSelectedFta] = useState("fta1");

//   useEffect(() => {
//     dispatch(fetchFta());
//   }, [dispatch]);

//   useEffect(() => {
//     const fetchCameras = async () => {
//       try {
//         const res = await fetch(`${VITE_BASE_URL}/api/cameras`);
//         if (!res.ok) throw new Error("Failed to load cameras");
//         const data = await res.json();
//         setCameras(data.cameras || []);
//       } catch (err) {
//         setCameraError(err.message);
//       }
//     };
//     fetchCameras();
//   }, []);

//   const handlePlay = (index) => {
//     setPlayingCameras((p) => ({ ...p, [index]: true }));
//   };

//   const handleStop = (index) => {
//     setPlayingCameras((p) => ({ ...p, [index]: false }));
//   };

//   const handleDetectionToggle = async () => {
//     try {
//       setDetectionLoading(true);
//       const endpoint = isDetectionRunning
//         ? "/api/sam/pause-detection"
//         : "/api/sam/start-detection";

//       const res = await fetch(
//         `${VITE_BASE_URL}${endpoint}?source=${selectedFta}`,
//         { method: "POST" },
//       );

//       if (!res.ok) throw new Error("Detection failed");
//       setIsDetectionRunning((p) => !p);
//     } catch {
//       alert("Detection toggle failed");
//     } finally {
//       setDetectionLoading(false);
//     }
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen p-3">
//         <Spinner />
//       </div>
//     );
//   }

//   if (error) {
//     return <div className="text-red-500 p-4">Something went wrong</div>;
//   }

//   const sidebarWidthOpen = "5rem";
//   const sidebarWidthClosed = "1rem";

//   return (
//     <div
//       className="relative flex flex-col"
//       style={{
//         minHeight: "100vh",
//         width: isSidebarOpen
//           ? `calc(100% - ${sidebarWidthOpen})`
//           : `calc(100% - ${sidebarWidthClosed})`,
//         marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
//         padding: "1.2rem 1.5rem",
//       }}
//     >
//       <PageHeader mainTitle="Analytics" subTitle="Surveillance & FTA" />

//       {/* MAIN TOGGLE */}

//       {/* TOP BAR : MAIN + FTA VIEW TOGGLES */}
//       <div className="flex items-center justify-between mt-4 mb-6">
//         {/* LEFT : MAIN TOGGLE */}
//         <div className="flex bg-[#E5F4FF] rounded-[14px] p-2">
//           <button
//             onClick={() => setMainView("surveillance")}
//             className={`px-6 py-2 rounded-[12px] font-semibold transition
//         ${
//           mainView === "surveillance"
//             ? "bg-white text-[#2DAFE6]"
//             : "text-gray-500"
//         }`}
//           >
//             Real-time Surveillance
//           </button>

//           <button
//             onClick={() => setMainView("fta")}
//             className={`px-6 py-2 rounded-[12px] font-semibold transition
//         ${mainView === "fta" ? "bg-white text-[#2DAFE6]" : "text-gray-500"}`}
//           >
//             FTA Defects
//           </button>
//         </div>

//         {/* RIGHT : BEFORE / AFTER (ONLY FOR FTA) */}
//         {mainView === "fta" && (
//           <div className="flex bg-[#E5F4FF] rounded-[14px] p-2">
//             {["before", "after"].map((v) => (
//               <button
//                 key={v}
//                 onClick={() => setViewType(v)}
//                 className={`px-6 py-2 rounded-[12px] font-semibold transition
//             ${viewType === v ? "bg-white text-[#2DAFE6]" : "text-gray-500"}`}
//               >
//                 {v === "before" ? "Before Maintenance" : "After Maintenance"}
//               </button>
//             ))}
//           </div>
//         )}

//         {/* START / PAUSE DETECTION (SURVEILLANCE ONLY) */}
//         {mainView === "surveillance" && (
//           <CustomButton
//             onClick={handleDetectionToggle}
//             disabled={detectionLoading}
//             className={`h-[40px] w-[170px]
//                 ${isDetectionRunning ? "bg-[#E55353]" : "bg-[#27A5CC]"}`}
//           >
//             {isDetectionRunning ? "Pause Detection" : "Start Detection"}
//           </CustomButton>
//         )}
//       </div>

//       {/* SURVEILLANCE */}
//       {mainView === "surveillance" && (
//         <>
//           {/* FTA RADIO */}
//           <div className="flex gap-6 mb-4">
//             {["fta1", "fta2"].map((fta) => (
//               <label
//                 key={fta}
//                 className="flex items-center gap-2 cursor-pointer"
//               >
//                 <input
//                   type="radio"
//                   name="fta"
//                   value={fta}
//                   checked={selectedFta === fta}
//                   onChange={(e) => setSelectedFta(e.target.value)}
//                 />
//                 <span className="font-semibold text-sm uppercase">{fta}</span>
//               </label>
//             ))}
//           </div>

//           {/* 🎥 CAMERA GRID – STREAMING STYLE */}
//           <div className="grid gap-8 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
//             {cameras.map((cam, index) => (
//               <div
//                 key={index}
//                 className="group relative rounded-2xl overflow-hidden bg-black
//                 shadow-lg hover:shadow-2xl transition-all duration-300"
//               >
//                 {/* VIDEO */}
//                 <div className="relative w-full aspect-video bg-black">
//                   {!playingCameras[index] && (
//                     <button
//                       onClick={() => handlePlay(index)}
//                       className="absolute inset-0 flex flex-col items-center justify-center
//                       bg-gradient-to-t from-black/90 via-black/60 to-black/40
//                       text-white"
//                     >
//                       <div
//                         className="w-16 h-16 rounded-full bg-white/20
//                         flex items-center justify-center text-3xl
//                         group-hover:scale-110 transition"
//                       >
//                         ▶
//                       </div>
//                       <span className="mt-3 text-sm tracking-wide">
//                         Play Stream
//                       </span>
//                     </button>
//                   )}

//                   {playingCameras[index] && (
//                     <>
//                       <iframe
//                         src={cam.stream_url}
//                         className="absolute inset-0 w-full h-full"
//                         allow="autoplay; fullscreen"
//                         allowFullScreen
//                         title={cam.camera_name}
//                         style={{ border: "none" }}
//                       />

//                       {/* TOP BAR */}
//                       <div
//                         className="absolute top-3 left-3 right-3
//                         flex justify-between items-center
//                         bg-black/50 backdrop-blur-md
//                         px-3 py-1.5 rounded-xl"
//                       >
//                         <span className="text-xs text-white flex items-center gap-2">
//                           <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
//                           LIVE
//                         </span>

//                         <button
//                           onClick={() => handleStop(index)}
//                           className="w-8 h-8 rounded-full bg-white/20
//                           text-white hover:bg-white/30 transition"
//                         >
//                           ❚❚
//                         </button>
//                       </div>
//                     </>
//                   )}
//                 </div>

//                 {/* CAMERA NAME OVERLAY */}
//                 <div
//                   className="absolute bottom-0 w-full
//                   bg-gradient-to-t from-black/90 to-transparent
//                   px-4 py-3 text-white text-sm font-semibold tracking-wide"
//                 >
//                   {cam.camera_name}
//                 </div>
//               </div>
//             ))}
//           </div>
//         </>
//       )}

//       {/* FTA VIEW */}
//       {mainView === "fta" && (
//         //220px
//         <div className="h-[calc(100vh-220px)] p-4 overflow-y-auto">
//           <FtaGrid data={ftaData || []} viewType={viewType} />
//         </div>
//       )}
//     </div>
//   );
// }

// export default FtaData;

// 6-feb correct code dont delete it ( i just align start-pause btn and before & after maintenance)

// import { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";

// import { fetchFta } from "../../features/fta/ftaSlice";
// import FtaGrid from "./FtaGrid";

// import CustomButton from "../../common/custom/CustomButton";
// import PageHeader from "../../components/PageHeader";
// import Spinner from "../../components/Spinner";

// const VITE_BASE_URL = import.meta.env.VITE_BASE_URL;

// function FtaData({ isSidebarOpen }) {
//   const dispatch = useDispatch();
//   const { ftaData, loading, error } = useSelector((state) => state.ftaData);

//   const [mainView, setMainView] = useState("surveillance");
//   const [viewType, setViewType] = useState("before");

//   const [isDetectionRunning, setIsDetectionRunning] = useState(false);
//   const [detectionLoading, setDetectionLoading] = useState(false);

//   const [cameras, setCameras] = useState([]);
//   const [cameraError, setCameraError] = useState(null);
//   const [playingCameras, setPlayingCameras] = useState({});

//   const [selectedFta, setSelectedFta] = useState("fta1");

//   useEffect(() => {
//     dispatch(fetchFta());
//   }, [dispatch]);

//   useEffect(() => {
//     const fetchCameras = async () => {
//       try {
//         const res = await fetch(`${VITE_BASE_URL}/api/cameras`);
//         if (!res.ok) throw new Error("Failed to load cameras");
//         const data = await res.json();
//         setCameras(data.cameras || []);
//       } catch (err) {
//         setCameraError(err.message);
//       }
//     };
//     fetchCameras();
//   }, []);

//   const handlePlay = (index) => {
//     setPlayingCameras((p) => ({ ...p, [index]: true }));
//   };

//   const handleStop = (index) => {
//     setPlayingCameras((p) => ({ ...p, [index]: false }));
//   };

//   const handleDetectionToggle = async () => {
//     try {
//       setDetectionLoading(true);
//       const endpoint = isDetectionRunning
//         ? "/api/sam/pause-detection"
//         : "/api/sam/start-detection";

//       const res = await fetch(
//         `${VITE_BASE_URL}${endpoint}?source=${selectedFta}`,
//         { method: "POST" }
//       );

//       if (!res.ok) throw new Error("Detection failed");
//       setIsDetectionRunning((p) => !p);
//     } catch {
//       alert("Detection toggle failed");
//     } finally {
//       setDetectionLoading(false);
//     }
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen p-3">
//         <Spinner />
//       </div>
//     );
//   }

//   if (error) {
//     return <div className="text-red-500 p-4">Something went wrong</div>;
//   }

//   const sidebarWidthOpen = "5rem";
//   const sidebarWidthClosed = "1rem";

//   return (
//     <div
//       className="relative flex flex-col"
//       style={{
//         minHeight: "100vh",
//         width: isSidebarOpen
//           ? `calc(100% - ${sidebarWidthOpen})`
//           : `calc(100% - ${sidebarWidthClosed})`,
//         marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
//         padding: "1.2rem 1.5rem",
//       }}
//     >
//       <PageHeader mainTitle="Analytics" subTitle="Surveillance & FTA" />

//       {/* MAIN TOGGLE */}
//       <div className="flex justify-start mt-4 mb-6">
//         <div className="flex bg-[#E5F4FF] rounded-[14px] p-2">
//           <button
//             onClick={() => setMainView("surveillance")}
//             className={`px-6 py-2 rounded-[12px] font-semibold transition
//               ${mainView === "surveillance"
//                 ? "bg-white text-[#2DAFE6]"
//                 : "text-gray-500"}`}
//           >
//             Real-time Surveillance
//           </button>

//           <button
//             onClick={() => setMainView("fta")}
//             className={`px-6 py-2 rounded-[12px] font-semibold transition
//               ${mainView === "fta"
//                 ? "bg-white text-[#2DAFE6]"
//                 : "text-gray-500"}`}
//           >
//             FTA Defects
//           </button>
//         </div>
//       </div>

//       {/* SURVEILLANCE */}
//       {mainView === "surveillance" && (
//         <>
//           <div className="flex justify-end mb-4">
//             <CustomButton
//               onClick={handleDetectionToggle}
//               disabled={detectionLoading}
//               className={`h-[40px] w-[170px]
//                 ${isDetectionRunning ? "bg-[#E55353]" : "bg-[#27A5CC]"}`}
//             >
//               {isDetectionRunning ? "Pause Detection" : "Start Detection"}
//             </CustomButton>
//           </div>

//           {/* FTA RADIO */}
//           <div className="flex gap-6 mb-4">
//             {["fta1", "fta2"].map((fta) => (
//               <label key={fta} className="flex items-center gap-2 cursor-pointer">
//                 <input
//                   type="radio"
//                   name="fta"
//                   value={fta}
//                   checked={selectedFta === fta}
//                   onChange={(e) => setSelectedFta(e.target.value)}
//                 />
//                 <span className="font-semibold text-sm uppercase">{fta}</span>
//               </label>
//             ))}
//           </div>

//           {/* 🎥 CAMERA GRID – STREAMING STYLE */}
//           <div className="grid gap-8 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
//             {cameras.map((cam, index) => (
//               <div
//                 key={index}
//                 className="group relative rounded-2xl overflow-hidden bg-black
//                 shadow-lg hover:shadow-2xl transition-all duration-300"
//               >
//                 {/* VIDEO */}
//                 <div className="relative w-full aspect-video bg-black">
//                   {!playingCameras[index] && (
//                     <button
//                       onClick={() => handlePlay(index)}
//                       className="absolute inset-0 flex flex-col items-center justify-center
//                       bg-gradient-to-t from-black/90 via-black/60 to-black/40
//                       text-white"
//                     >
//                       <div className="w-16 h-16 rounded-full bg-white/20
//                         flex items-center justify-center text-3xl
//                         group-hover:scale-110 transition">
//                         ▶
//                       </div>
//                       <span className="mt-3 text-sm tracking-wide">
//                         Play Stream
//                       </span>
//                     </button>
//                   )}

//                   {playingCameras[index] && (
//                     <>
//                       <iframe
//                         src={cam.stream_url}
//                         className="absolute inset-0 w-full h-full"
//                         allow="autoplay; fullscreen"
//                         allowFullScreen
//                         title={cam.camera_name}
//                         style={{ border: "none" }}
//                       />

//                       {/* TOP BAR */}
//                       <div className="absolute top-3 left-3 right-3
//                         flex justify-between items-center
//                         bg-black/50 backdrop-blur-md
//                         px-3 py-1.5 rounded-xl">
//                         <span className="text-xs text-white flex items-center gap-2">
//                           <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
//                           LIVE
//                         </span>

//                         <button
//                           onClick={() => handleStop(index)}
//                           className="w-8 h-8 rounded-full bg-white/20
//                           text-white hover:bg-white/30 transition"
//                         >
//                           ❚❚
//                         </button>
//                       </div>
//                     </>
//                   )}
//                 </div>

//                 {/* CAMERA NAME OVERLAY */}
//                 <div className="absolute bottom-0 w-full
//                   bg-gradient-to-t from-black/90 to-transparent
//                   px-4 py-3 text-white text-sm font-semibold tracking-wide">
//                   {cam.camera_name}
//                 </div>
//               </div>
//             ))}
//           </div>

//         </>
//       )}

//       {/* FTA VIEW */}
//       {mainView === "fta" && (
//         <>
//           <div className="flex justify-end mb-2">
//             <div className="flex bg-[#E5F4FF] rounded-[14px] p-2">
//               {["before", "after"].map((v) => (
//                 <button
//                   key={v}
//                   onClick={() => setViewType(v)}
//                   className={`px-6 py-2 rounded-[12px] font-semibold
//                     ${viewType === v
//                       ? "bg-white text-[#2DAFE6]"
//                       : "text-gray-500"}`}
//                 >
//                   {v === "before" ? "Before Maintenance" : "After Maintenance"}
//                 </button>
//               ))}
//             </div>
//           </div>

//           <div className="h-[calc(100vh-220px)] p-4 overflow-y-auto">
//             <FtaGrid data={ftaData || []} viewType={viewType} />
//           </div>
//         </>
//       )}
//     </div>
//   );
// }

// export default FtaData;

// // perfect
// import { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";

// import { fetchFta } from "../../features/fta/ftaSlice";
// import FtaGrid from "./FtaGrid";

// import CustomButton from "../../common/custom/CustomButton";
// import PageHeader from "../../components/PageHeader";
// import Spinner from "../../components/Spinner";

// const VITE_BASE_URL = import.meta.env.VITE_BASE_URL;

// function FtaData({ isSidebarOpen }) {
//   const dispatch = useDispatch();

//   const { ftaData, loading, error } = useSelector((state) => state.ftaData);

//   /* ================= MAIN TOGGLE ================= */
//   const [mainView, setMainView] = useState("surveillance"); // surveillance | fta

//   /* ================= BEFORE / AFTER ================= */
//   const [viewType, setViewType] = useState("before");

//   /* ================= DETECTION ================= */
//   const [isDetectionRunning, setIsDetectionRunning] = useState(false);
//   const [detectionLoading, setDetectionLoading] = useState(false);

//   /* ================= CAMERA ================= */
//   const [cameras, setCameras] = useState([]);
//   const [cameraError, setCameraError] = useState(null);
//   const [playingCameras, setPlayingCameras] = useState({});

//   /* ================= FTA SELECTION ================= */
//   const [selectedFta, setSelectedFta] = useState("fta1");

//   /* ================= FETCH DATA ================= */
//   useEffect(() => {
//     dispatch(fetchFta());
//   }, [dispatch]);

//   useEffect(() => {
//     const fetchCameras = async () => {
//       try {
//         const res = await fetch(`${VITE_BASE_URL}/api/cameras`);
//         if (!res.ok) throw new Error("Failed to load cameras");
//         const data = await res.json();
//         setCameras(data.cameras || []);
//       } catch (err) {
//         setCameraError(err.message);
//       }
//     };
//     fetchCameras();
//   }, []);

//   /* ================= CAMERA CONTROLS ================= */
//   const handlePlay = (index) => {
//     setPlayingCameras((p) => ({ ...p, [index]: true }));
//   };

//   const handleStop = (index) => {
//     setPlayingCameras((p) => ({ ...p, [index]: false }));
//   };

//   /// handelFtaToggle

//   const handleDetectionToggle = async () => {
//     try {
//       setDetectionLoading(true);

//       const endpoint = isDetectionRunning
//         ? "/api/sam/pause-detection"
//         : "/api/sam/start-detection";

//       //  backend expects `source` in query
//       // const url = `https://hindalcobackend.moreyeahsai.com${endpoint}?source=${selectedFta}`;

//       // const res = await fetch(url, {
//       //   method: "POST",
//       // });
//       const res = await fetch(
//         `${VITE_BASE_URL}${endpoint}?source=${selectedFta}`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//         },
//       );

//       if (!res.ok) throw new Error("Detection failed");

//       setIsDetectionRunning((prev) => !prev);
//     } catch (err) {
//       alert("Detection toggle failed");
//     } finally {
//       setDetectionLoading(false);
//     }
//   };

//   /* ================= STATE ================= */
//   if (loading) {
//     return (
//       <div className="min-h-screen p-3">
//         <Spinner />
//       </div>
//     );
//   }

//   if (error) {
//     return <div className="text-red-500 p-4">Something went wrong</div>;
//   }

//   const gridData =
//     viewType === "before"
//       ? (ftaData || []).filter((d) => d.status?.toLowerCase() !== "resolved")
//       : ftaData || [];

//   const sidebarWidthOpen = "5rem";
//   const sidebarWidthClosed = "1rem";

//   return (
//     <div
//       className="relative flex flex-col"
//       style={{
//         minHeight: "100vh",
//         width: isSidebarOpen
//           ? `calc(100% - ${sidebarWidthOpen})`
//           : `calc(100% - ${sidebarWidthClosed})`,
//         marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
//         padding: "1.2rem 1.5rem",
//       }}
//     >
//       {/* ================= HEADER ================= */}
//       <PageHeader mainTitle="Analytics" subTitle="Surveillance & FTA" />

//       {/* ================= MAIN TOGGLE ================= */}
//       <div className="flex justify-start mt-4 mb-6">
//         <div className="flex bg-[#E5F4FF] rounded-[14px] p-2">
//           <button
//             onClick={() => setMainView("surveillance")}
//             className={`px-6 py-2 rounded-[12px] font-semibold transition font-urbanist cursor-pointer
//               ${
//                 mainView === "surveillance"
//                   ? "bg-white text-[#2DAFE6]"
//                   : "text-gray-500"
//               }`}
//           >
//             Real-time Surveillance
//           </button>

//           <button
//             onClick={() => setMainView("fta")}
//             className={`px-6 py-2 rounded-[12px] font-semibold transition font-urbanist cursor-pointer
//               ${
//                 mainView === "fta" ? "bg-white text-[#2DAFE6]" : "text-gray-500"
//               }`}
//           >
//             FTA Defects
//           </button>
//         </div>
//       </div>

//       {/* ================= SURVEILLANCE ================= */}
//       {mainView === "surveillance" && (
//         <>
//           {/* DETECTION BUTTON */}
//           <div className="flex justify-end mb-4">
//             <CustomButton
//               onClick={handleDetectionToggle}
//               disabled={detectionLoading}
//               className={`h-[40px] w-[170px]
//                 ${isDetectionRunning ? "bg-[#E55353]" : "bg-[#27A5CC]"}`}
//             >
//               {isDetectionRunning ? "Pause Detection" : "Start Detection"}
//             </CustomButton>
//           </div>

//           {/* ================= FTA RADIO ================= */}

//           <div className="flex items-center gap-6 mb-4">
//             <label className="flex items-center gap-2 cursor-pointer">
//               <input
//                 type="radio"
//                 name="fta"
//                 value="fta1"
//                 checked={selectedFta === "fta1"}
//                 onChange={(e) => setSelectedFta(e.target.value)}
//               />
//               <span className="font-semibold text-sm">FTA-1</span>
//             </label>

//             <label className="flex items-center gap-2 cursor-pointer">
//               <input
//                 type="radio"
//                 name="fta"
//                 value="fta2"
//                 checked={selectedFta === "fta2"}
//                 onChange={(e) => setSelectedFta(e.target.value)}
//               />
//               <span className="font-semibold text-sm">FTA-2</span>
//             </label>
//           </div>

//           {/* CAMERA GRID – RESPONSIVE FIX */}
//           <div className="grid gap-6 grid-cols-1 sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
//             {cameras.map((cam, index) => (
//               <div
//                 key={index}
//                 className="bg-white rounded-2xl border border-[#EAF6FE] overflow-hidden flex flex-col"
//               >
//                 {/* HEADER */}
//                 <div className="bg-[#EAF6FE] text-[#2480C3] font-semibold text-sm py-2 text-center border-b shrink-0">
//                   {cam.camera_name}
//                 </div>

//                 {/* VIDEO CONTAINER */}
//                 <div className="relative w-full aspect-video bg-black overflow-hidden">
//                   {!playingCameras[index] && (
//                     <button
//                       onClick={() => handlePlay(index)}
//                       className="absolute inset-0 flex flex-col items-center justify-center
//               bg-gradient-to-br from-black/90 to-black/70 text-white"
//                     >
//                       <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-2xl">
//                         ▶
//                       </div>
//                       <span className="mt-3 text-sm">Play Stream</span>
//                     </button>
//                   )}

//                   {playingCameras[index] && (
//                     <>
//                       <iframe
//                         src={cam.stream_url}
//                         className="absolute inset-0 w-full h-full"
//                         allow="autoplay; fullscreen"
//                         allowFullScreen
//                         title={cam.camera_name}
//                         style={{ border: "none" }}
//                       />

//                       {/* LIVE BAR */}
//                       <div className="absolute top-2 left-2 right-2 flex justify-between px-3 py-1.5 bg-black/40 rounded-lg">
//                         <span className="text-xs text-white flex items-center gap-2">
//                           <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
//                           LIVE
//                         </span>

//                         <button
//                           onClick={() => handleStop(index)}
//                           className="w-8 h-8 rounded-full bg-white/10 text-white"
//                         >
//                           ❚❚
//                         </button>
//                       </div>
//                     </>
//                   )}
//                 </div>
//               </div>
//             ))}
//           </div>
//         </>
//       )}

//       {/* ================= FTA ================= */}
//       {mainView === "fta" && (
//         <>
//           {/* BEFORE / AFTER */}
//           <div className="flex justify-end -mt-[10px] mb-4">
//             <div className="flex bg-[#E5F4FF] rounded-[14px] p-2">
//               <button
//                 onClick={() => setViewType("before")}
//                 className={`px-6 py-2 rounded-[12px] font-semibold
//                   ${
//                     viewType === "before"
//                       ? "bg-white text-[#2DAFE6]"
//                       : "text-gray-500"
//                   }`}
//               >
//                 Before Maintenance
//               </button>

//               <button
//                 onClick={() => setViewType("after")}
//                 className={`px-6 py-2 rounded-[12px] font-semibold
//                   ${
//                     viewType === "after"
//                       ? "bg-white text-[#2DAFE6]"
//                       : "text-gray-500"
//                   }`}
//               >
//                 After Maintenance
//               </button>
//             </div>
//           </div>

//           <div className=" h-[calc(100vh-220px)] p-4 overflow-y-auto">
//             <FtaGrid data={gridData} viewType={viewType} />
//           </div>
//         </>
//       )}
//     </div>
//   );
// }

// export default FtaData;
