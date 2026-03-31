import { useState } from 'react';
import { HeartIcon, BellIcon, BellSlashIcon, TrashIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import { useMyFavorites, useToggleFavorite, useSetFavoriteNotify } from '../../hooks/useFavorites';
import { Link } from 'react-router-dom';
import Spinner from '../../components/ui/Spinner';

export default function FavoritesPage() {
  const [page, setPage] = useState(0);
  const { data, isLoading } = useMyFavorites(page);
  const toggle = useToggleFavorite();
  const setNotify = useSetFavoriteNotify();

  if (isLoading) return <div className="flex justify-center py-20"><Spinner /></div>;

  const favorites = data?.content || [];

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center gap-3 mb-6 animate-fade-in-up">
        <HeartSolid className="h-7 w-7 text-red-500" />
        <h1 className="text-2xl font-bold text-gray-900">My Favorites</h1>
      </div>

      {favorites.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <HeartIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No favorite stations yet.</p>
          <Link to="/stations" className="text-emerald-600 text-sm mt-2 inline-block hover:underline">Browse Stations</Link>
        </div>
      ) : (
        <div className="grid gap-4 animate-fade-in-up animate-stagger-1">
          {favorites.map((fav) => (
            <div key={fav.id} className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between hover:shadow-sm transition-shadow">
              <Link to={`/stations/${fav.stationId}`} className="flex-1">
                <h3 className="font-semibold text-gray-900">{fav.stationName}</h3>
                <p className="text-sm text-gray-500">{fav.stationAddress}</p>
                <div className="flex gap-4 mt-2 text-xs text-gray-500">
                  <span>Rating: {fav.averageRating?.toFixed(1) || 'N/A'}</span>
                  <span>Available: {fav.availableSlots} slots</span>
                </div>
              </Link>
              <div className="flex items-center gap-2">
                <button onClick={() => setNotify.mutate({ stationId: fav.stationId, enabled: !fav.notifyOnAvailable })}
                  className={`p-2 rounded-lg transition-colors ${fav.notifyOnAvailable ? 'text-emerald-600 bg-emerald-50' : 'text-gray-400 hover:text-gray-600'}`}
                  title={fav.notifyOnAvailable ? 'Notifications on' : 'Enable notifications'}>
                  {fav.notifyOnAvailable ? <BellIcon className="h-5 w-5" /> : <BellSlashIcon className="h-5 w-5" />}
                </button>
                <button onClick={() => toggle.mutate(fav.stationId)} className="p-2 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="px-4 py-2 rounded-lg border text-sm disabled:opacity-50">Previous</button>
          <span className="px-4 py-2 text-sm text-gray-600">Page {page + 1} of {data.totalPages}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= data.totalPages - 1} className="px-4 py-2 rounded-lg border text-sm disabled:opacity-50">Next</button>
        </div>
      )}
    </div>
  );
}
