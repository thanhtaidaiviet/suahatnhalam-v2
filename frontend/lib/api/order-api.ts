import { apiClient } from './client';
import { Order } from '@/types';

export const orderApi = {
  create: (data: any) =>
    apiClient.post<Order>('/api/checkout', data),

  createGuest: (data: any) =>
    apiClient.post<Order>('/api/checkout', data),

  getAll: (skip = 0, limit = 10) =>
    apiClient.get<{ data: Order[]; total: number }>('/api/orders', {
      params: { skip, limit },
    }),

  getById: (id: string) =>
    apiClient.get<Order>(`/api/orders/${id}`),

  getPublicById: (id: string) =>
    apiClient.get<Order>(`/api/orders/public/${id}`),

  confirmPayment: (id: string) =>
    apiClient.post<Order>(`/api/orders/${id}/confirm-payment`),
};
