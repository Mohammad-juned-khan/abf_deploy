import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { detectionChartService } from "../../Services/chartService";
// Define custom colors for each detection source
const COLORS = {
  Rover: "#30ABE2",
  "FTA Camera": "#17974B",
};

function DetectionChart() {
  const [detectionChart, setDetectionChart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchDetectionChart = async () => {
      try {
        const response = await detectionChartService();
        let chartData = response.data.detection_sources.map((item) => ({
          name: item.detection_source,
          count: item.count,
        }));

        chartData = chartData.filter((item) => item.count >= 5);

        setDetectionChart(chartData);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch Detection status");
        setLoading(false);
      }
    };

    fetchDetectionChart();
  }, []);

  if (loading) return <p>Loading chart...</p>;
  if (error) return <p>{error}</p>;
  return (
    <div className="w-full h-[250px] p-5">
      <h1 className="text-sm font-semibold text-gray-800 mb-1">
        Detection Source
      </h1>
      <ResponsiveContainer width="90%" height="90%">
        <BarChart
          data={detectionChart}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="count">
            {detectionChart.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[entry.name] || "#8884d8"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default DetectionChart;
