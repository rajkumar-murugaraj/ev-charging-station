import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewsApi } from '../api/reviews';
import { ReviewRequest } from '../types';
import toast from 'react-hot-toast';

export function useStationReviews(stationId: number, page = 0, size = 10) {
  return useQuery({
    queryKey: ['reviews', stationId, page, size],
    queryFn: () => reviewsApi.getByStation(stationId, page, size).then(r => r.data),
    enabled: !!stationId,
  });
}

export function useCreateReview(stationId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ReviewRequest) => reviewsApi.create(stationId, data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', stationId] });
      queryClient.invalidateQueries({ queryKey: ['station', stationId] });
      toast.success('Review submitted!');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    },
  });
}

export function useDeleteReview(stationId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reviewId: number) => reviewsApi.delete(stationId, reviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', stationId] });
      queryClient.invalidateQueries({ queryKey: ['station', stationId] });
      toast.success('Review deleted');
    },
  });
}
