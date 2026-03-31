export enum PaymentStatus {
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export interface PaymentRequest {
  bookingId: number;
}

export interface PaymentVerifyRequest {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface PaymentResponse {
  id: number;
  bookingId: number;
  amount: number;
  currency: string;
  paymentMethod: string;
  transactionId: string;
  razorpayKeyId: string;
  status: PaymentStatus;
  createdAt: string;
}
