import { apiClient } from './client';
import { GuestCartSummary } from '@/types';

export const cartApi = {
  build: (data: { userId?: string; items?: Array<{ productId: string; quantity?: number }> }) =>
    apiClient.post<GuestCartSummary>('/api/cart', data),
};
