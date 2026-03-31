import { useStationPriceHistory } from '../../hooks/usePriceHistory';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Spinner from '../ui/Spinner';

export default function PriceHistoryChart({ stationId }: { stationId: number }) {
  const { data, isLoading } = useStationPriceHistory(stationId, 7);

  if (isLoading) return <div className="flex justify-center py-4"><Spinner /></div>;
  if (!data || data.length === 0) return <p className="text-sm text-gray-500 text-center py-4">No price history available.</p>;

  const chartData = data.map(p => ({
    time: new Date(p.recordedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit' }),
    price: p.price,
    multiplier: p.multiplier,
  }));

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="font-semibold text-gray-900 mb-3 text-sm">Price History (7 days)</h3>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip formatter={(v) => [`\u20B9${v ?? 0}`, 'Price']} />
          <Line type="monotone" dataKey="price" stroke="#10b981" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
