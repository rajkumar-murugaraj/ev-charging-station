import { useState, useMemo } from 'react';
import { CalendarDaysIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { useParams } from 'react-router-dom';
import { useStationBookings } from '../../hooks/useBookings';
import Spinner from '../../components/ui/Spinner';
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns';

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function BookingCalendarPage() {
  const { id } = useParams();
  const stationId = Number(id);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const { data, isLoading } = useStationBookings(stationId, 0, 100);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);

  const bookings = data?.content || [];

  if (isLoading) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <div className="flex items-center gap-3">
          <CalendarDaysIcon className="h-7 w-7 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900">Booking Calendar</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setWeekStart(w => addDays(w, -7))} className="p-2 rounded-lg border hover:bg-gray-50"><ChevronLeftIcon className="h-4 w-4" /></button>
          <span className="text-sm font-medium px-3">{format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d, yyyy')}</span>
          <button onClick={() => setWeekStart(w => addDays(w, 7))} className="p-2 rounded-lg border hover:bg-gray-50"><ChevronRightIcon className="h-4 w-4" /></button>
        </div>
      </div>

      <div className="bg-white rounded-xl border overflow-auto animate-fade-in-up animate-stagger-1">
        <div className="grid grid-cols-8 min-w-[800px]">
          <div className="border-r border-b p-2 bg-gray-50 text-xs font-medium text-gray-500">Time</div>
          {days.map(d => (
            <div key={d.toISOString()} className={`border-b p-2 text-center text-xs font-medium ${isSameDay(d, new Date()) ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-50 text-gray-600'}`}>
              {format(d, 'EEE dd')}
            </div>
          ))}
          {HOURS.map(h => (
            <>
              <div key={`h-${h}`} className="border-r border-b p-2 text-xs text-gray-400">{String(h).padStart(2, '0')}:00</div>
              {days.map(d => {
                const dayBookings = bookings.filter(b => {
                  const start = parseISO(b.startTime);
                  const end = parseISO(b.endTime);
                  return isSameDay(start, d) && start.getHours() <= h && end.getHours() > h;
                });
                return (
                  <div key={`${d.toISOString()}-${h}`} className="border-b border-r p-0.5 min-h-[32px]">
                    {dayBookings.map(b => (
                      <div key={b.id} className={`text-[10px] px-1 py-0.5 rounded ${b.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-700' : b.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'}`} title={`${b.userName} - ${b.slotNumber}`}>
                        {b.slotNumber}
                      </div>
                    ))}
                  </div>
                );
              })}
            </>
          ))}
        </div>
      </div>
    </div>
  );
}
