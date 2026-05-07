import { apiClient } from './client';
import { Product } from '@/types';

export const productApi = {
  getAll: (params?: any) =>
    apiClient.get<{ data: Product[]; total: number }>( '/api/products', { params }),

  getById: (id: string) =>
    apiClient.get<Product>(`/api/products/${id}`),

  search: (query: string, skip = 0, limit = 20) =>
    apiClient.get<{ data: Product[]; total: number }>('/api/products/search', {
      params: { q: query, skip, limit },
    }),

  getByCategory: (categoryId: string, skip = 0, limit = 20) =>
    apiClient.get<{ data: Product[]; total: number }>(`/api/products/category/${categoryId}`, {
      params: { skip, limit },
    }),
};
