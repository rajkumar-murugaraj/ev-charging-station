import { useState } from 'react';
import { CurrencyRupeeIcon } from '@heroicons/react/24/outline';
import { useStationAnalytics } from '../../hooks/useAI';
import { useParams } from 'react-router-dom';
import { exportsApi } from '../../api/exports';
import ExportButton from '../../components/common/ExportButton';
import Spinner from '../../components/ui/Spinner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function RevenuePage() {
  const { id } = useParams();
  const stationId = Number(id);
  const [days, setDays] = useState(30);
  const { data, isLoading } = useStationAnalytics(stationId, days);

  if (isLoading) return <div className="flex justify-center py-20"><Spinner /></div>;
  if (!data) return null;

  const chartData = Object.entries(data.revenueByDay || {}).map(([day, rev]) => ({ day, revenue: rev }));

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <div className="flex items-center gap-3">
          <CurrencyRupeeIcon className="h-7 w-7 text-emerald-600" />
          <h1 className="text-2xl font-bold text-gray-900">Revenue Dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          <select value={days} onChange={e => setDays(Number(e.target.value))} className="px-3 py-2 border rounded-xl text-sm">
            <option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option>
          </select>
          <ExportButton onClick={() => exportsApi.stationBookingsCSV(stationId)} label="Export CSV" />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 animate-fade-in-up animate-stagger-1">
        <div className="bg-white rounded-xl border p-5">
          <p className="text-xs text-gray-500">Total Revenue</p>
          <p className="text-2xl font-bold text-gray-900">{'\u20B9'}{data.totalRevenue?.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl border p-5">
          <p className="text-xs text-gray-500">Total Bookings</p>
          <p className="text-2xl font-bold text-gray-900">{data.totalBookings}</p>
        </div>
        <div className="bg-white rounded-xl border p-5">
          <p className="text-xs text-gray-500">Avg per Booking</p>
          <p className="text-2xl font-bold text-gray-900">{'\u20B9'}{data.averageRevenuePerBooking?.toFixed(0)}</p>
        </div>
        <div className="bg-white rounded-xl border p-5">
          <p className="text-xs text-gray-500">Completion Rate</p>
          <p className="text-2xl font-bold text-gray-900">{(data.completionRate * 100).toFixed(1)}%</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border p-5 animate-fade-in-up animate-stagger-2">
        <h3 className="font-semibold mb-4">Revenue by Day</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => [`\u20B9${v ?? 0}`, 'Revenue']} />
            <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
