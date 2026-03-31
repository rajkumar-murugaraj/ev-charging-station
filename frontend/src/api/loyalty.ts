import client from './client';
import { LoyaltyAccountResponse, LoyaltyTransactionResponse } from '../types/loyalty';
import { Page } from '../types';

export const loyaltyApi = {
  getAccount: () => client.get<LoyaltyAccountResponse>('/api/loyalty'),
  getTransactions: (page = 0, size = 20) => client.get<Page<LoyaltyTransactionResponse>>('/api/loyalty/transactions', { params: { page, size } }),
  redeem: (points: number) => client.post<{ remainingPoints: number }>('/api/loyalty/redeem', null, { params: { points } }),
};
