import { useState } from 'react';
import { useMyBookings } from '../../hooks/useBookings';
import BookingCard from '../../components/booking/BookingCard';
import Pagination from '../../components/ui/Pagination';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { CalendarDaysIcon } from '@heroicons/react/24/outline';
import clsx from 'clsx';

const TABS = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'] as const;

const TAB_COLORS: Record<string, string> = {
  All: 'border-emerald-500 text-emerald-600',
  Pending: 'border-amber-500 text-amber-600',
  Confirmed: 'border-blue-500 text-blue-600',
  Completed: 'border-emerald-500 text-emerald-600',
  Cancelled: 'border-red-500 text-red-600',
};

export default function MyBookingsPage() {
  const [page, setPage] = useState(0);
  const [tab, setTab] = useState<(typeof TABS)[number]>('All');
  const { data, isLoading } = useMyBookings(page, 10);

  const filtered = data?.content.filter((b) => {
    if (tab === 'All') return true;
    return b.status === tab.toUpperCase();
  });

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in-up">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">My Bookings</h1>
          <p className="text-gray-400 mt-1">Track and manage your charging sessions</p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-6 overflow-x-auto animate-fade-in-up animate-stagger-1">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setPage(0); }}
              className={clsx(
                'flex-1 min-w-[5rem] px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all',
                tab === t
                  ? 'bg-white shadow-sm border-b-2 ' + (TAB_COLORS[t] || 'border-emerald-500 text-emerald-600')
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Result count */}
        {filtered && filtered.length > 0 && (
          <p className="text-sm text-gray-500 mb-4 animate-fade-in">{filtered.length} booking{filtered.length !== 1 ? 's' : ''}</p>
        )}

        {isLoading ? (
          <Spinner className="py-12" />
        ) : filtered && filtered.length > 0 ? (
          <div className="space-y-4">
            {filtered.map((b, i) => (
              <div key={b.id} className={`animate-fade-in-up animate-stagger-${Math.min(i + 1, 6)}`}>
                <BookingCard booking={b} />
              </div>
            ))}
            {data && <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />}
          </div>
        ) : (
          <EmptyState
            icon={<CalendarDaysIcon className="h-12 w-12" />}
            title="No bookings found"
            description={tab !== 'All' ? `No ${tab.toLowerCase()} bookings` : 'Start by booking a charging slot'}
          />
        )}
      </div>
    </div>
  );
}
