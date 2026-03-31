import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useStationAnalytics } from '../../hooks/useAI';
import Card from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const PERIODS = [7, 30, 90] as const;

export default function AnalyticsPage() {
  const { id } = useParams<{ id: string }>();
  const [days, setDays] = useState<number>(30);
  const { data, isLoading } = useStationAnalytics(Number(id), days);

  if (isLoading) return <Spinner className="py-12" />;
  if (!data) return <p className="text-gray-500">No analytics data available.</p>;

  const revenueData = Object.entries(data.revenueByDay).map(([day, rev]) => ({ day, revenue: rev }));
  const utilizationData = data.hourlyUtilization.map((h) => ({ hour: `${h.hour}:00`, rate: h.utilizationRate }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <h1 className="text-2xl font-bold text-gray-900">{data.stationName} Analytics</h1>
        <div className="flex gap-2">
          {PERIODS.map((p) => (
            <Button key={p} size="sm" variant={days === p ? 'primary' : 'secondary'} onClick={() => setDays(p)}>
              {p}d
            </Button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 animate-fade-in-up animate-stagger-1">
        <Card className="p-4"><p className="text-sm text-gray-500">Revenue</p><p className="text-2xl font-bold text-gray-900">{'\u20B9'}{data.totalRevenue}</p></Card>
        <Card className="p-4"><p className="text-sm text-gray-500">Bookings</p><p className="text-2xl font-bold text-gray-900">{data.totalBookings}</p></Card>
        <Card className="p-4"><p className="text-sm text-gray-500">Completion Rate</p><p className="text-2xl font-bold text-green-600">{data.completionRate}%</p></Card>
        <Card className="p-4"><p className="text-sm text-gray-500">Avg Utilization</p><p className="text-2xl font-bold text-blue-600">{data.averageUtilizationRate}%</p></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 animate-fade-in-up animate-stagger-2">
        {/* Revenue by Day */}
        <Card className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Revenue by Day</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Hourly Utilization */}
        <Card className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Hourly Utilization</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={utilizationData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="hour" tick={{ fontSize: 11 }} interval={3} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="rate" stroke="#3b82f6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>Peak: {data.peakHour}</span>
            <span>Slowest: {data.slowestHour}</span>
          </div>
        </Card>
      </div>

      {/* AI Insight */}
      {data.aiGrowthInsight && (
        <Card className="p-6 bg-blue-50 border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-2">AI Growth Insight</h3>
          <p className="text-sm text-blue-800">{data.aiGrowthInsight}</p>
        </Card>
      )}
    </div>
  );
}
