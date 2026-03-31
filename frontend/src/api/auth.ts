import client from './client';
import { LoginRequest, RegisterRequest, AuthResponse } from '../types';

export const authApi = {
  login: (data: LoginRequest) =>
    client.post<AuthResponse>('/api/auth/login', data),
  register: (data: RegisterRequest) =>
    client.post<AuthResponse>('/api/auth/register', data),
  refresh: (refreshToken: string) =>
    client.post<AuthResponse>('/api/auth/refresh', { refreshToken }),
};
