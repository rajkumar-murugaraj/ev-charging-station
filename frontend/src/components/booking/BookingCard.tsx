import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { BookingResponse } from '../../types';
import Card from '../ui/Card';
import BookingStatusBadge from './BookingStatusBadge';
import { ClockIcon, BoltIcon } from '@heroicons/react/24/outline';

interface BookingCardProps {
  booking: BookingResponse;
  className?: string;
}

export default function BookingCard({ booking, className = '' }: BookingCardProps) {
  const navigate = useNavigate();

  return (
    <Card hover onClick={() => navigate(`/my-bookings/${booking.id}`)} className={`p-5 group ${className}`}>
      <div className="flex justify-between items-start mb-3">
        <div className="min-w-0">
          <h3 className="font-bold text-gray-900 truncate group-hover:text-emerald-600 transition-colors">{booking.stationName}</h3>
          <p className="flex items-center gap-1 text-sm text-gray-500 mt-0.5">
            <BoltIcon className="h-3.5 w-3.5" /> Slot {booking.slotNumber}
          </p>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>

      <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-3">
        <ClockIcon className="h-4 w-4 shrink-0" />
        <span>{format(new Date(booking.startTime), 'MMM d, h:mm a')} — {format(new Date(booking.endTime), 'h:mm a')}</span>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <span className="text-lg font-bold text-gray-900">{'\u20B9'}{booking.totalAmount.toFixed(2)}</span>
        <span className="text-xs text-emerald-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity">View details →</span>
      </div>
    </Card>
  );
}
