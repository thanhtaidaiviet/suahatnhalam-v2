import { apiClient } from './client';
import { Order } from '@/types';

export const orderApi = {
  createGuest: (data: any) =>
    apiClient.post<Order>('/orders/guest', data),

  create: (data: any) =>
    apiClient.post<Order>('/orders', data),

  getAll: (skip = 0, limit = 10) =>
    apiClient.get<{ data: Order[]; total: number }>('/orders', {
      params: { skip, limit },
    }),

  getById: (id: string) =>
    apiClient.get<Order>(`/orders/${id}`),

  getPublicById: (id: string) =>
    apiClient.get<Order>(`/orders/public/${id}`),

  confirmPayment: (id: string) =>
    apiClient.post<Order>(`/orders/${id}/confirm-payment`),
};
