import { apiClient } from './client';
import { User } from '@/types';

export const usersApi = {
  getProfile: () =>
    apiClient.get<User>('/api/users/profile'),

  updateProfile: (data: any) =>
    apiClient.put<User>('/api/users/profile', data),

  addToWishlist: (productId: string) =>
    apiClient.post(`/api/users/{id}/wishlist/${productId}`),

  removeFromWishlist: (productId: string) =>
    apiClient.delete(`/api/users/{id}/wishlist/${productId}`),
};
