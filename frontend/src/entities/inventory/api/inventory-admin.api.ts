import { adminClient, PaginatedResponse } from '@/shared/api';
import { components } from '@/shared/api/generated/schema';

export type AdjustStockRequest = components['schemas']['AdjustStockRequestDto'];

export const inventoryAdminApi = {
  async listInventory(params?: { page?: number; limit?: number }): Promise<PaginatedResponse<any>> {
    const res = await adminClient.get<PaginatedResponse<any>>('/admin/inventory', { params });
    return res.data;
  },

  async getInventory(id: string): Promise<any> {
    const res = await adminClient.get<any>(`/admin/inventory/${id}`);
    return res.data;
  },

  async adjustStock(id: string, data: AdjustStockRequest): Promise<any> {
    const res = await adminClient.post<any>(`/admin/inventory/${id}/adjustments`, data);
    return res.data;
  },

  async getMovements(id: string, params?: { page?: number; limit?: number }): Promise<PaginatedResponse<any>> {
    const res = await adminClient.get<PaginatedResponse<any>>(`/admin/inventory/${id}/movements`, { params });
    return res.data;
  },
};

export const inventoryAdminKeys = {
  all: ['inventory', 'admin'] as const,
  list: (params?: any) => [...inventoryAdminKeys.all, 'list', params] as const,
  detail: (id: string) => [...inventoryAdminKeys.all, 'detail', id] as const,
  movements: (id: string) => [...inventoryAdminKeys.all, 'movements', id] as const,
};
