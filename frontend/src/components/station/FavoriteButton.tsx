import { HeartIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import { useToggleFavorite, useIsFavorited } from '../../hooks/useFavorites';
import { useAuthStore } from '../../stores/authStore';

export default function FavoriteButton({ stationId, size = 'md' }: { stationId: number; size?: 'sm' | 'md' }) {
  const { isAuthenticated } = useAuthStore();
  const { data: isFav } = useIsFavorited(isAuthenticated ? stationId : 0);
  const toggle = useToggleFavorite();

  if (!isAuthenticated) return null;

  const cls = size === 'sm' ? 'h-5 w-5' : 'h-6 w-6';

  return (
    <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle.mutate(stationId); }}
      className="p-1.5 rounded-full hover:bg-red-50 transition-colors" title={isFav ? 'Remove from favorites' : 'Add to favorites'}>
      {isFav ? <HeartSolid className={`${cls} text-red-500`} /> : <HeartIcon className={`${cls} text-gray-400 hover:text-red-400`} />}
    </button>
  );
}
