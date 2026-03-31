import { Role } from './user';

export interface AdminUserResponse {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  avatarUrl?: string;
  banned: boolean;
  banReason?: string;
  locale: string;
  darkMode: boolean;
  createdAt: string;
}

export interface AdminUserUpdateRequest {
  role?: Role;
  banned?: boolean;
  banReason?: string;
}

export interface AdminStatsResponse {
  totalUsers: number;
  totalStations: number;
  totalBookings: number;
  totalRevenue: number;
  totalSlots: number;
  availableSlots: number;
  activeBookings: number;
  avgRating?: number;
}
