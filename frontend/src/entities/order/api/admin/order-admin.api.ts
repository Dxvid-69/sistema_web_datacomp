import { adminClient, PaginatedResponse } from '@/shared/api';
import { components } from '@/shared/api/generated/schema';

export type HandoverShalomRequest = components['schemas']['HandoverShalomRequestDto'];

export const orderAdminApi = {
  async listAllOrders(params?: { page?: number; limit?: number; status?: string }): Promise<PaginatedResponse<any>> {
    const res = await adminClient.get<PaginatedResponse<any>>('/admin/orders', { params });
    return res.data;
  },

  async getOrder(id: string): Promise<any> {
    const res = await adminClient.get<any>(`/admin/orders/${id}`);
    return res.data;
  },

  async cancelOrder(id: string, reason: string): Promise<any> {
    const res = await adminClient.post<any>(`/admin/orders/${id}/cancel`, { reason });
    return res.data;
  },

  async getShipping(orderId: string): Promise<any> {
    const res = await adminClient.get<any>(`/admin/shipping/${orderId}`);
    return res.data;
  },

  async prepareShipping(orderId: string): Promise<any> {
    const res = await adminClient.post<any>(`/admin/shipping/${orderId}/prepare`);
    return res.data;
  },

  async readyShipping(orderId: string): Promise<any> {
    const res = await adminClient.post<any>(`/admin/shipping/${orderId}/ready`);
    return res.data;
  },

  async handoverShalom(orderId: string, data: HandoverShalomRequest): Promise<any> {
    const res = await adminClient.post<any>(`/admin/shipping/${orderId}/handover-shalom`, data);
    return res.data;
  },

  async confirmDelivery(orderId: string): Promise<any> {
    const res = await adminClient.post<any>(`/admin/shipping/${orderId}/confirm-delivery`, {});
    return res.data;
  },
};

export const orderAdminKeys = {
  all: ['orders', 'admin'] as const,
  list: (params?: any) => [...orderAdminKeys.all, 'list', params] as const,
  detail: (id: string) => [...orderAdminKeys.all, 'detail', id] as const,
  shipping: (orderId: string) => [...orderAdminKeys.all, 'shipping', orderId] as const,
};
