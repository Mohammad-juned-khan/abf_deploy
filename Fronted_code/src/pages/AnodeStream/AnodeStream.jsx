import { useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader";
import ShiftInfo from "../../components/ShiftInfo";
import AnodeDetectionControl from "./AnodeDetectionControl";
const VITE_BASE_URL = import.meta.env.VITE_BASE_URL;

function AnodeStream({ isSidebarOpen }) {
  /* ================= CAMERA STATE ================= */
  const [cameras, setCameras] = useState([]);
  const [cameraError, setCameraError] = useState(null);
  const [playingCameras, setPlayingCameras] = useState({});

  /* ================= FETCH CAMERAS ================= */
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

  /* ================= CONTROLS ================= */
  const handlePlay = (index) => {
    setPlayingCameras((p) => ({ ...p, [index]: true }));
  };

  const handleStop = (index) => {
    setPlayingCameras((p) => ({ ...p, [index]: false }));
  };

  /* ================= SIDEBAR WIDTH ================= */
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
      {/* HEADER */}
      <PageHeader mainTitle="Anode Stream" />
      <ShiftInfo />
      <AnodeDetectionControl />

      {/* ERROR */}
      {cameraError && <div className="text-red-500 mb-4">{cameraError}</div>}

      {/* ================= CAMERA GRID ================= */}
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-3 mt-6 overflow-y-auto">
        {/* {cameras.map((cam, index) => ( */}
        {cameras.slice(0, 2).map((cam, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl border border-[#EAF6FE] overflow-hidden flex flex-col"
          >
            {/* CAMERA HEADER */}
            <div className="bg-[#EAF6FE] text-[#2480C3] font-semibold text-sm py-2 text-center border-b shrink-0">
              {cam.camera_name}
            </div>

            {/* VIDEO */}
            <div className="relative w-full aspect-video bg-black overflow-hidden">
              {!playingCameras[index] && (
                <button
                  onClick={() => handlePlay(index)}
                  className="absolute inset-0 flex flex-col items-center justify-center
                    bg-gradient-to-br from-black/90 to-black/70 text-white"
                >
                  <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-2xl">
                    ▶
                  </div>
                  <span className="mt-3 text-sm">Play Stream</span>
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
                    style={{ border: "none" }}
                  />

                  {/* LIVE BAR */}
                  <div className="absolute top-2 left-2 right-2 flex justify-between px-3 py-1.5 bg-black/40 rounded-lg">
                    <span className="text-xs text-white flex items-center gap-2">
                      <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                      LIVE
                    </span>

                    <button
                      onClick={() => handleStop(index)}
                      className="w-8 h-8 rounded-full bg-white/10 text-white"
                    >
                      ❚❚
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AnodeStream;
