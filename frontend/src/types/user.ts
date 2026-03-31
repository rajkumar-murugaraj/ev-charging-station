export enum Role {
  USER = 'USER',
  STATION_OWNER = 'STATION_OWNER',
  ADMIN = 'ADMIN',
}

export interface UserResponse {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
  createdAt: string;
}

export interface UpdateProfileRequest {
  name: string;
  phone?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
