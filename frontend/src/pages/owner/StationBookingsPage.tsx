import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useStationBookings, useCompleteBooking } from '../../hooks/useBookings';
import { useStation } from '../../hooks/useStations';
import { BookingStatus } from '../../types';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import BookingStatusBadge from '../../components/booking/BookingStatusBadge';
import Pagination from '../../components/ui/Pagination';
import Spinner from '../../components/ui/Spinner';
import { format } from 'date-fns';
import { CalendarDaysIcon, ClockIcon, BoltIcon } from '@heroicons/react/24/outline';
import clsx from 'clsx';

const TABS = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'] as const;

export default function StationBookingsPage() {
  const { id } = useParams<{ id: string }>();
  const stationId = Number(id);
  const [page, setPage] = useState(0);
  const [tab, setTab] = useState<(typeof TABS)[number]>('All');
  const { data: station } = useStation(stationId);
  const { data, isLoading } = useStationBookings(stationId, page, 10);
  const completeBooking = useCompleteBooking();

  const filtered = data?.content.filter((b) => {
    if (tab === 'All') return true;
    return b.status === tab.toUpperCase();
  });

  return (
    <div>
      <div className="mb-6 animate-fade-in-up">
        <h1 className="text-2xl font-bold text-gray-900">Station Bookings</h1>
        {station && <p className="text-sm text-gray-500 mt-0.5">{station.name}</p>}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-6 overflow-x-auto animate-fade-in-up animate-stagger-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setPage(0); }}
            className={clsx(
              'flex-1 min-w-[5rem] px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all',
              tab === t ? 'bg-white shadow-sm text-emerald-600' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {isLoading ? <Spinner /> : (
        <div className="space-y-3">
          {filtered && filtered.length > 0 ? (
            <>
              {filtered.map((b, i) => (
                <Card key={b.id} variant="elevated" className={`p-5 animate-fade-in-up animate-stagger-${Math.min(i + 1, 6)}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {/* Avatar */}
                      <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                        <span className="text-sm font-bold text-emerald-700">{b.userName.charAt(0).toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{b.userName}</p>
                        <div className="flex items-center gap-3 text-sm text-gray-500 mt-0.5">
                          <span className="flex items-center gap-1"><BoltIcon className="h-3.5 w-3.5" /> Slot {b.slotNumber}</span>
                          <span className="flex items-center gap-1">
                            <ClockIcon className="h-3.5 w-3.5" />
                            {format(new Date(b.startTime), 'MMM d, h:mm a')} — {format(new Date(b.endTime), 'h:mm a')}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold text-gray-900">{'\u20B9'}{b.totalAmount.toFixed(2)}</span>
                      <BookingStatusBadge status={b.status} />
                      {b.status === BookingStatus.CONFIRMED && (
                        <Button size="sm" onClick={() => completeBooking.mutate(b.id)} loading={completeBooking.isPending}>
                          Complete
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
              {data && <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />}
            </>
          ) : (
            <Card variant="elevated" className="p-12 text-center animate-fade-in-up">
              <CalendarDaysIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">{tab === 'All' ? 'No bookings yet.' : `No ${tab.toLowerCase()} bookings.`}</p>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
