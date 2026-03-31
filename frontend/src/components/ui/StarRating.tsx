import { StarIcon } from '@heroicons/react/24/solid';
import { StarIcon as StarOutline } from '@heroicons/react/24/outline';
import clsx from 'clsx';

interface StarRatingProps {
  rating: number;
  max?: number;
  onChange?: (rating: number) => void;
  size?: 'sm' | 'md';
}

export default function StarRating({ rating, max = 5, onChange, size = 'md' }: StarRatingProps) {
  const iconClass = clsx({
    'h-4 w-4': size === 'sm',
    'h-5 w-5': size === 'md',
  });

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }, (_, i) => {
        const filled = i < Math.round(rating);
        return (
          <button
            key={i}
            type="button"
            onClick={() => onChange?.(i + 1)}
            disabled={!onChange}
            className={clsx('text-yellow-400', onChange && 'cursor-pointer hover:scale-110 transition-transform')}
          >
            {filled ? <StarIcon className={iconClass} /> : <StarOutline className={iconClass} />}
          </button>
        );
      })}
    </div>
  );
}
