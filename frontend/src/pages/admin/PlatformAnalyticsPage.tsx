import { ChartBarIcon, UsersIcon, BuildingOfficeIcon, CurrencyRupeeIcon, BoltIcon } from '@heroicons/react/24/outline';
import { useAdminStats } from '../../hooks/useAdmin';
import Spinner from '../../components/ui/Spinner';

export default function PlatformAnalyticsPage() {
  const { data: stats, isLoading } = useAdminStats();

  if (isLoading) return <div className="flex justify-center py-20"><Spinner /></div>;
  if (!stats) return null;

  const cards = [
    { label: 'Total Users', value: stats.totalUsers, icon: UsersIcon, color: 'text-blue-600 bg-blue-50' },
    { label: 'Total Stations', value: stats.totalStations, icon: BuildingOfficeIcon, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Total Bookings', value: stats.totalBookings, icon: BoltIcon, color: 'text-amber-600 bg-amber-50' },
    { label: 'Total Revenue', value: `₹${stats.totalRevenue?.toLocaleString() || 0}`, icon: CurrencyRupeeIcon, color: 'text-purple-600 bg-purple-50' },
    { label: 'Total Slots', value: stats.totalSlots, icon: BoltIcon, color: 'text-orange-600 bg-orange-50' },
    { label: 'Available Slots', value: stats.availableSlots, icon: BoltIcon, color: 'text-green-600 bg-green-50' },
    { label: 'Active Bookings', value: stats.activeBookings, icon: BoltIcon, color: 'text-cyan-600 bg-cyan-50' },
  ];

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center gap-3 mb-6 animate-fade-in-up">
        <ChartBarIcon className="h-7 w-7 text-purple-600" />
        <h1 className="text-2xl font-bold text-gray-900">Platform Analytics</h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <div key={c.label} className={`bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 animate-fade-in-up animate-stagger-${Math.min(i + 1, 6)}`}>
            <div className={`h-10 w-10 rounded-xl ${c.color} flex items-center justify-center mb-3`}>
              <c.icon className="h-5 w-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{c.value}</p>
            <p className="text-xs text-gray-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
