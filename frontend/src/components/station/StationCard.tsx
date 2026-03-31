import { useNavigate } from 'react-router-dom';
import { MapPinIcon, StarIcon, BoltIcon, ClockIcon } from '@heroicons/react/24/solid';
import { StationResponse } from '../../types';
import Card from '../ui/Card';

interface StationCardProps {
  station: StationResponse;
  distance?: number;
}

export default function StationCard({ station, distance }: StationCardProps) {
  const navigate = useNavigate();
  const availRatio = station.totalSlots > 0 ? station.availableSlots / station.totalSlots : 0;
  const stripColor = availRatio > 0.5 ? 'bg-emerald-500' : availRatio > 0 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <Card hover onClick={() => navigate(`/stations/${station.id}`)} className="relative overflow-hidden">
      {/* Availability strip */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${stripColor}`} />

      {/* Subtle gradient accent */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-emerald-50 to-transparent rounded-bl-3xl pointer-events-none" />

      <div className="p-5 pl-5">
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-900 text-base truncate">{station.name}</h3>
            <div className="flex items-center gap-1.5 mt-1.5 text-sm text-gray-500">
              <MapPinIcon className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
              <span className="truncate">{station.address}</span>
            </div>
          </div>
          {station.averageRating > 0 && (
            <div className="flex items-center gap-1 ml-3 bg-amber-50 px-2 py-1 rounded-lg">
              <StarIcon className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-sm font-bold text-amber-700">{station.averageRating.toFixed(1)}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 mt-4 flex-wrap">
          {/* Availability badge with dot */}
          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
            station.availableSlots > 0
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-red-50 text-red-700'
          }`}>
            <span className={`h-1.5 w-1.5 rounded-full ${
              station.availableSlots > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'
            }`} />
            <BoltIcon className="h-3 w-3" />
            {station.availableSlots}/{station.totalSlots} available
          </span>

          {station.openingTime && station.closingTime && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 bg-gray-50 px-2.5 py-1 rounded-full">
              <ClockIcon className="h-3 w-3" />
              {station.openingTime} - {station.closingTime}
            </span>
          )}

          {distance !== undefined && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
              {distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
