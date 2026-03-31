export interface PriceHistoryResponse {
  slotId: number;
  price: number;
  multiplier: number;
  demandLevel?: string;
  recordedAt: string;
}
