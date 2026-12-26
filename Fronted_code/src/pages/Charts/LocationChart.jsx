import { useEffect, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { locationChartService } from '../../Services/chartService';

const RADIAN = Math.PI / 180;
const COLORS = ['#17974B', '#30ABE2', '#2480C3', '#E0F1FF'];

function LocationChart() {
  const [locationChart, setLocationChart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchLocationChart = async () => {
      try {
        const response = await locationChartService();
        if (response.data?.location_types) {
          const chartData = response.data.location_types.map((item) => ({
            name: item.location_type,
            value: item.count,
          }));
          setLocationChart(chartData);
        }
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchLocationChart();
  }, []);

  const renderCustomizedLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
  }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-(midAngle ?? 0) * RADIAN);
    const y = cy + radius * Math.sin(-(midAngle ?? 0) * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        fontSize="0.8rem"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
      >
        {`${((percent ?? 0) * 100).toFixed(0)}%`}
      </text>
    );
  };

  if (loading) return <p className="text-sm text-gray-500">Loading...</p>;
  if (error) return <p className="text-sm text-red-500">Error loading chart</p>;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-white rounded-2xl p-[1vw]">
      <h1 className=" mt-[1vw] self-start text-sm font-semibold text-gray-800 mb-1">
        Defect Type
      </h1>

      <div className="flex w-full h-full items-center justify-evenly">
        {/* Chart */}
        <div className="w-[60%] h-[20vh] flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={locationChart}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius="80%"
                fill="#8884d8"
                dataKey="value"
              >
                {locationChart.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [`${value}`, `${name}`]}
                contentStyle={{
                  background: '#fff',
                  border: '1px solid #ccc',
                  borderRadius: '6px',
                  fontSize: '0.75rem',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex flex-col justify-center gap-[0.4vw] text-[0.8vw]">
          {locationChart.map((entry, index) => (
            <div
              key={index}
              className="flex items-center gap-[0.4vw] text-gray-700"
            >
              <span
                className="inline-block w-[0.6vw] h-[0.6vw] rounded-full"
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              />
              <span>{entry.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default LocationChart;
