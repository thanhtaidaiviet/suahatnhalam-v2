import { apiClient } from './client';
import { User } from '@/types';

export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post<{ access_token: string; user: User }>('/api/auth/login', {
      email,
      password,
    }),

  register: (email: string, password: string, firstName: string, lastName: string) =>
    apiClient.post<{ access_token: string; user: User }>('/api/auth/register', {
      email,
      password,
      firstName,
      lastName,
    }),

  getMe: () => apiClient.post<User>('/api/auth/me'),
};
