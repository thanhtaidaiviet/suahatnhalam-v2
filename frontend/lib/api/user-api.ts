import { apiClient } from './client';
import { User } from '@/types';

export const usersApi = {
  getProfile: () =>
    apiClient.get<User>('/users/profile'),

  updateProfile: (data: any) =>
    apiClient.put<User>('/users/profile', data),

  addToWishlist: (productId: string) =>
    apiClient.post(`/users/{id}/wishlist/${productId}`),

  removeFromWishlist: (productId: string) =>
    apiClient.delete(`/users/{id}/wishlist/${productId}`),
};
