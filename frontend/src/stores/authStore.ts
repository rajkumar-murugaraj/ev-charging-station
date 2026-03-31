import { create } from 'zustand';
import { authApi } from '../api/auth';
import { Role, LoginRequest, RegisterRequest } from '../types';

interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  isUser: () => boolean;
  isOwner: () => boolean;
  isAdmin: () => boolean;
}

const stored = localStorage.getItem('ev_auth');
const initial = stored ? JSON.parse(stored) : {};

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: initial.accessToken || null,
  refreshToken: initial.refreshToken || null,
  user: initial.user || null,
  isAuthenticated: !!initial.accessToken,

  login: async (data) => {
    const res = await authApi.login(data);
    const { accessToken, refreshToken, userId, name, email, role } = res.data;
    const user = { id: userId, name, email, role };
    const state = { accessToken, refreshToken, user };
    localStorage.setItem('ev_auth', JSON.stringify(state));
    set({ ...state, isAuthenticated: true });
  },

  register: async (data) => {
    const res = await authApi.register(data);
    const { accessToken, refreshToken, userId, name, email, role } = res.data;
    const user = { id: userId, name, email, role };
    const state = { accessToken, refreshToken, user };
    localStorage.setItem('ev_auth', JSON.stringify(state));
    set({ ...state, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('ev_auth');
    set({ accessToken: null, refreshToken: null, user: null, isAuthenticated: false });
  },

  isUser: () => get().user?.role === Role.USER,
  isOwner: () => get().user?.role === Role.STATION_OWNER,
  isAdmin: () => get().user?.role === Role.ADMIN,
}));
