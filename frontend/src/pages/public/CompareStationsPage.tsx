import { useSearchParams, Link } from 'react-router-dom';
import { useStation } from '../../hooks/useStations';
import { ScaleIcon } from '@heroicons/react/24/outline';
import Spinner from '../../components/ui/Spinner';

function StationColumn({ id }: { id: number }) {
  const { data: s, isLoading } = useStation(id);
  if (isLoading) return <div className="flex justify-center py-8"><Spinner /></div>;
  if (!s) return <p className="text-gray-500 text-center py-8">Station not found</p>;
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <Link to={`/stations/${s.id}`} className="font-semibold text-gray-900 text-lg hover:text-emerald-600">{s.name}</Link>
      <p className="text-sm text-gray-500 mb-4">{s.address}</p>
      <div className="space-y-3 text-sm">
        <div className="flex justify-between"><span className="text-gray-500">Rating</span><span className="font-semibold">{s.averageRating?.toFixed(1) || 'N/A'} ({s.totalReviews} reviews)</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Total Slots</span><span className="font-semibold">{s.totalSlots}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Available</span><span className="font-semibold text-green-600">{s.availableSlots}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Charger Types</span><span className="font-semibold">{[...new Set(s.slots?.map(sl => sl.chargerType))].join(', ') || '-'}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Min Price</span><span className="font-semibold">{'\u20B9'}{Math.min(...(s.slots?.map(sl => Number(sl.pricePerHour)) || [0])).toFixed(2)}/hr</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Max Price</span><span className="font-semibold">{'\u20B9'}{Math.max(...(s.slots?.map(sl => Number(sl.pricePerHour)) || [0])).toFixed(2)}/hr</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Hours</span><span className="font-semibold">{s.openingTime || 'Open'} - {s.closingTime || '24/7'}</span></div>
        {s.amenities && <div className="flex justify-between"><span className="text-gray-500">Amenities</span><span className="font-semibold text-right max-w-[150px] truncate">{s.amenities}</span></div>}
      </div>
    </div>
  );
}

export default function CompareStationsPage() {
  const [params] = useSearchParams();
  const ids = (params.get('ids') || '').split(',').filter(Boolean).map(Number);

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center gap-3 mb-6 animate-fade-in-up">
        <ScaleIcon className="h-7 w-7 text-indigo-600" />
        <h1 className="text-2xl font-bold text-gray-900">Compare Stations</h1>
      </div>
      {ids.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border">
          <ScaleIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Select stations to compare from the station list.</p>
          <Link to="/stations" className="text-emerald-600 text-sm mt-2 inline-block hover:underline">Browse Stations</Link>
        </div>
      ) : (
        <div className={`grid gap-4 animate-fade-in-up animate-stagger-1 ${ids.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
          {ids.map(id => <StationColumn key={id} id={id} />)}
        </div>
      )}
    </div>
  );
}
