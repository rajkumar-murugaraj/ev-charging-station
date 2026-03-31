import { useState } from 'react';
import { useStationReviews } from '../../hooks/useReviews';
import StarRating from '../ui/StarRating';
import Pagination from '../ui/Pagination';
import Spinner from '../ui/Spinner';
import { formatDistanceToNow } from 'date-fns';

interface ReviewListProps {
  stationId: number;
}

export default function ReviewList({ stationId }: ReviewListProps) {
  const [page, setPage] = useState(0);
  const { data, isLoading } = useStationReviews(stationId, page, 5);

  if (isLoading) return <Spinner />;
  if (!data || data.content.length === 0) {
    return <p className="text-sm text-gray-500 py-4">No reviews yet. Be the first to review!</p>;
  }

  return (
    <div className="space-y-4">
      {data.content.map((review) => (
        <div key={review.id} className="border-b border-gray-100 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm text-gray-900">{review.userName}</span>
              <StarRating rating={review.rating} size="sm" />
            </div>
            <span className="text-xs text-gray-400">
              {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
            </span>
          </div>
          {review.comment && <p className="mt-1 text-sm text-gray-600">{review.comment}</p>}
        </div>
      ))}
      <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
    </div>
  );
}
