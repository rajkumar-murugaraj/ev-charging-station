import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { loyaltyApi } from '../api/loyalty';

export function useLoyaltyAccount() {
  return useQuery({
    queryKey: ['loyalty'],
    queryFn: () => loyaltyApi.getAccount().then(r => r.data),
  });
}

export function useLoyaltyTransactions(page = 0, size = 20) {
  return useQuery({
    queryKey: ['loyalty', 'transactions', page],
    queryFn: () => loyaltyApi.getTransactions(page, size).then(r => r.data),
  });
}

export function useRedeemPoints() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (points: number) => loyaltyApi.redeem(points).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['loyalty'] }); },
  });
}
