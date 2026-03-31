export * from './auth';
export * from './station';
export * from './slot';
export * from './booking';
export * from './payment';
export * from './review';
export * from './notification';
export * from './user';
export * from './ai';
export * from './favorite';
export * from './vehicle';
export * from './waitlist';
export * from './session';
export * from './loyalty';
export * from './maintenance';
export * from './audit';
export * from './admin';
export * from './priceHistory';

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  errors?: Record<string, string>;
}
