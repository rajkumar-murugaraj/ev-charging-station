import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { HourlyDemand } from '../../types';

interface DemandChartProps {
  data: HourlyDemand[];
}

export default function DemandChart({ data }: DemandChartProps) {
  const chartData = data.map((d) => ({
    hour: `${d.hour}:00`,
    demand: Math.round(d.demandScore * 100),
    level: d.demandLevel,
  }));

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="hour" tick={{ fontSize: 11 }} interval={2} />
          <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
          <Tooltip
            formatter={(value) => [`${value}%`, 'Demand']}
            contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
          />
          <Bar dataKey="demand" fill="#22c55e" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
