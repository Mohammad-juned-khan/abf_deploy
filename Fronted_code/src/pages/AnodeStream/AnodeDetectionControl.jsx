import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import axiosInstance from "../../api/axiosInstance";

const PIPELINE_NAMES = { single: "Single Anode OCR", packet: "Packet OCR" };

function AnodeDetectionControl() {
  const [zones, setZones] = useState([]);
  const [selected, setSelected] = useState({});
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const refresh = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get("/api/anode/detection/zones");
      setZones(data.zones);
      setProblem("");
    } catch (err) {
      setProblem(
        err.response?.status === 403
          ? "You do not have permission to view anode detection"
          : "Anode detection service is not reachable",
      );
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 3000);
    return () => clearInterval(timer);
  }, [refresh]);

  const chosen = zones.filter((z) => selected[z.id]);

  const send = async (action, ids) => {
    setBusy(true);
    try {
      const { data } = await axiosInstance.post(
        `/api/anode/${action}-detection`,
        { zones: ids },
        { timeout: 90000 },
      );
      const { results } = data;
      Object.entries(results).forEach(([id, r]) => {
        const label = zones.find((z) => z.id === id)?.label || id;
        (r.ok ? toast.success : toast.error)(`${label}: ${r.message}`);
      });
    } catch (err) {
      toast.error(
        err.response?.status === 403
          ? "You do not have permission to start or stop detection"
          : "Anode detection service is not reachable",
      );
    } finally {
      await refresh();
      setBusy(false);
    }
  };

  const canStart = !busy && chosen.some((z) => !z.running);
  const canStop = !busy && chosen.some((z) => z.running);

  return (
    <div className="mt-4 bg-white rounded-2xl border border-[#EAF6FE] p-4 flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap gap-6">
        {problem && <span className="text-sm text-red-500">{problem}</span>}
        {zones.map((z) => (
          <label key={z.id} className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              className="mt-1"
              checked={!!selected[z.id]}
              onChange={(e) =>
                setSelected((s) => ({ ...s, [z.id]: e.target.checked }))
              }
            />
            <span className="flex flex-col">
              <span className="text-sm font-semibold text-gray-800">
                {z.label}
              </span>
              <span className="text-xs text-gray-500">
                {z.pipelines.map((p) => PIPELINE_NAMES[p] || p).join(" + ")}
              </span>
              <span
                className={`text-xs ${
                  z.state === "error" || z.state === "no_stream"
                    ? "text-red-500"
                    : z.running
                      ? "text-green-600"
                      : "text-gray-400"
                }`}
              >
                {z.message ||
                  (z.running ? "Running" : z.configured ? "Stopped" : "RTSP URL not set")}
              </span>
            </span>
          </label>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={() =>
            send("start", chosen.filter((z) => !z.running).map((z) => z.id))
          }
          disabled={!canStart}
          className="px-5 py-2 rounded-lg bg-[#27A4CD] text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Start Detection
        </button>
        <button
          onClick={() =>
            send("stop", chosen.filter((z) => z.running).map((z) => z.id))
          }
          disabled={!canStop}
          className="px-5 py-2 rounded-lg bg-red-500 text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Stop Detection
        </button>
      </div>
    </div>
  );
}

export default AnodeDetectionControl;
