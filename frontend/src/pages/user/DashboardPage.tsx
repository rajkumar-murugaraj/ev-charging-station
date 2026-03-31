import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useMyBookings } from '../../hooks/useBookings';
import { useRecommendations } from '../../hooks/useAI';
import { useGeolocation } from '../../hooks/useGeolocation';
import BookingCard from '../../components/booking/BookingCard';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import {
  BoltIcon,
  MapIcon,
  CalendarDaysIcon,
  CurrencyRupeeIcon,
  CheckCircleIcon,
  ClockIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data: bookings, isLoading } = useMyBookings(0, 6);
  const { location } = useGeolocation();
  const { data: recommendations } = useRecommendations(location?.latitude, location?.longitude);

  const allBookings = bookings?.content || [];
  const totalSpent = allBookings.reduce((s, b) => s + b.totalAmount, 0);
  const active = allBookings.filter(b => b.status === 'CONFIRMED' || b.status === 'PENDING').length;
  const completed = allBookings.filter(b => b.status === 'COMPLETED').length;

  const stats = [
    { label: 'Total Bookings', value: bookings?.totalElements || 0, icon: CalendarDaysIcon, color: 'bg-blue-50 text-blue-600' },
    { label: 'Active', value: active, icon: ClockIcon, color: 'bg-amber-50 text-amber-600' },
    { label: 'Completed', value: completed, icon: CheckCircleIcon, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Total Spent', value: `\u20B9${totalSpent.toFixed(0)}`, icon: CurrencyRupeeIcon, color: 'bg-violet-50 text-violet-600' },
  ];

  return (
    <div>
      {/* Welcome Banner */}
      <section className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 overflow-hidden relative">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in-up">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Welcome back, {user?.name}!</h1>
          <p className="text-gray-400 mt-1">Here's what's happening with your EV charging.</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((s, i) => (
            <Card key={s.label} variant="elevated" className={`p-5 animate-fade-in-up animate-stagger-${i + 1}`}>
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${s.color}`}>
                  <s.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            { to: '/stations', icon: BoltIcon, title: 'Find Stations', desc: 'Browse nearby chargers', color: 'text-emerald-600 bg-emerald-50' },
            { to: '/my-bookings', icon: CalendarDaysIcon, title: 'My Bookings', desc: 'View all reservations', color: 'text-blue-600 bg-blue-50' },
            { to: '/route-planner', icon: MapIcon, title: 'Route Planner', desc: 'Plan your trip', color: 'text-purple-600 bg-purple-50' },
          ].map((a, i) => (
            <Link key={a.to} to={a.to}>
              <Card hover variant="elevated" className={`p-5 flex items-center gap-4 group animate-fade-in-up animate-stagger-${i + 3}`}>
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${a.color} group-hover:scale-110 transition-transform`}>
                  <a.icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 group-hover:text-emerald-600 transition-colors">{a.title}</p>
                  <p className="text-xs text-gray-500">{a.desc}</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Recent Bookings */}
        <div className="mb-8 animate-fade-in-up animate-stagger-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Recent Bookings</h2>
            <Link to="/my-bookings"><Button variant="ghost" size="sm">View all →</Button></Link>
          </div>
          {isLoading ? (
            <Spinner />
          ) : allBookings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {allBookings.slice(0, 3).map((b) => <BookingCard key={b.id} booking={b} />)}
            </div>
          ) : (
            <Card variant="elevated" className="p-8 text-center">
              <CalendarDaysIcon className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No bookings yet. <Link to="/stations" className="text-emerald-600 hover:underline">Find a station</Link></p>
            </Card>
          )}
        </div>

        {/* AI Recommendations */}
        {recommendations && recommendations.recommendations.length > 0 && (
          <div className="animate-fade-in-up animate-stagger-6">
            <div className="flex items-center gap-2 mb-4">
              <SparklesIcon className="h-5 w-5 text-violet-500" />
              <h2 className="text-lg font-bold text-gray-900">Recommended for You</h2>
            </div>
            {recommendations.aiInsight && (
              <Card variant="elevated" className="p-4 mb-4 bg-violet-50 border-violet-200">
                <p className="text-sm text-violet-800">{recommendations.aiInsight}</p>
              </Card>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recommendations.recommendations.slice(0, 3).map((rec) => (
                <Link key={rec.stationId} to={`/stations/${rec.stationId}`}>
                  <Card hover variant="elevated" className="p-4 group">
                    <p className="font-semibold text-gray-900 group-hover:text-emerald-600 transition-colors">{rec.stationName}</p>
                    <p className="text-sm text-gray-500 mt-1">{rec.address}</p>
                    <p className="text-xs text-emerald-600 mt-2 font-medium">{rec.reason}</p>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
