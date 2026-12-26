import { useEffect, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { maintenanceChartService } from "../../Services/chartService";

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#A020F0",
  "#FF0000",
];

function MaintenanceChart() {
  const [maintenanceChart, setMaintenanceChart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMaintenanceData = async () => {
      try {
        const response = await maintenanceChartService();
        const chartData = response.data.maintenance_status.map((item) => ({
          name: item.status,
          value: item.count,
        }));

        setMaintenanceChart(chartData);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch maintenance status");
        setLoading(false);
      }
    };

    fetchMaintenanceData();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <h1 className="text-[0.9rem]    mt-[2vw] self-start text-sm font-semibold text-gray-800 mb-1">
        Maintenance Status
      </h1>

      <div className="flex-1 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={maintenanceChart}
              cx="50%"
              cy="50%"
              innerRadius="40%"
              outerRadius="70%"
              paddingAngle={4}
              dataKey="value"
            >
              {maintenanceChart.map((entry, index) => (
                <Cell
                  key={`cell-${entry.name}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default MaintenanceChart;
