import { useState } from 'react';
import { useCreateReview } from '../../hooks/useReviews';
import StarRating from '../ui/StarRating';
import Button from '../ui/Button';

interface ReviewFormProps {
  stationId: number;
}

export default function ReviewForm({ stationId }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const createReview = useCreateReview(stationId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;
    createReview.mutate(
      { rating, comment: comment || undefined },
      {
        onSuccess: () => {
          setRating(0);
          setComment('');
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Your rating</label>
        <StarRating rating={rating} onChange={setRating} />
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Write a comment (optional)..."
        rows={3}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
      />
      <Button type="submit" size="sm" loading={createReview.isPending} disabled={rating === 0}>
        Submit Review
      </Button>
    </form>
  );
}
