export type LoyaltyTier = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
export type LoyaltyTransactionType = 'EARNED' | 'REDEEMED' | 'EXPIRED' | 'BONUS';

export interface LoyaltyAccountResponse {
  id: number;
  pointsBalance: number;
  lifetimePoints: number;
  tier: LoyaltyTier;
  nextTierPoints: number;
  nextTierName: string;
}

export interface LoyaltyTransactionResponse {
  id: number;
  points: number;
  type: LoyaltyTransactionType;
  description: string;
  referenceId?: number;
  createdAt: string;
}
