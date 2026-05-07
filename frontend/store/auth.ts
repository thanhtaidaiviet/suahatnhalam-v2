import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';
import { authApi } from '@/lib/api/auth-api';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: async (email: string, password: string) => {
        const response = await authApi.login(email, password);
        set({
          user: response.data.user,
          token: response.data.access_token,
          isAuthenticated: true,
        });
        localStorage.setItem('token', response.data.access_token);
      },
      register: async (email: string, password: string, firstName: string, lastName: string) => {
        const response = await authApi.register(email, password, firstName, lastName);
        set({
          user: response.data.user,
          token: response.data.access_token,
          isAuthenticated: true,
        });
        localStorage.setItem('token', response.data.access_token);
      },
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        localStorage.removeItem('token');
      },
      setUser: (user: User) => set({ user }),
    }),
    {
      name: 'auth-store',
    }
  )
);
