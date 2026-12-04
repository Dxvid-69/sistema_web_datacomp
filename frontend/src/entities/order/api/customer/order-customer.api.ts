import { customerClient, publicClient, PaginatedResponse } from '@/shared/api';
import { components } from '@/shared/api/generated/schema';

export type CreateCheckoutRequest = components['schemas']['CreateCheckoutRequestDto'] & {
  successUrl?: string;
  cancelUrl?: string;
};
export type CancelOrderRequest = components['schemas']['CancelOrderRequestDto'];

export interface CheckoutResponse {
  orderId: string;
  orderNumber: string;
  totalAmount?: number | string;
  total?: string;
  status?: string;
  clientSecret?: string;
  checkoutUrl?: string;
  stripeSessionId?: string;
}

export interface StripeStatusResponse {
  connected: boolean;
  mode: 'test' | 'live' | 'unconfigured';
  currency: string;
  message: string;
}

export interface ConfirmStripeSessionResponse {
  confirmed: boolean;
  orderId: string;
  orderNumber?: string;
  status: string;
  sessionId: string;
}

export const orderCustomerApi = {
  async getStripeStatus(): Promise<StripeStatusResponse> {
    const res = await publicClient.get<StripeStatusResponse>('/payments/stripe/status');
    return res.data;
  },

  async confirmStripeSession(sessionId: string, orderId?: string): Promise<ConfirmStripeSessionResponse> {
    const res = await publicClient.post<ConfirmStripeSessionResponse>('/payments/stripe/confirm-session', {
      sessionId,
      orderId,
    });
    return res.data;
  },

  async createCheckout(data: CreateCheckoutRequest): Promise<CheckoutResponse> {
    const res = await customerClient.post<CheckoutResponse>('/checkout', data);
    return res.data;
  },

  async listMyOrders(params?: { page?: number; limit?: number }): Promise<PaginatedResponse<any>> {
    const res = await customerClient.get<PaginatedResponse<any>>('/orders/me', { params });
    return res.data;
  },

  async getOrder(id: string): Promise<any> {
    const res = await customerClient.get<any>(`/orders/${id}`);
    return res.data;
  },

  async cancelOrder(id: string, reason: string): Promise<any> {
    const res = await customerClient.post<any>(`/orders/${id}/cancel`, { reason });
    return res.data;
  },
};

export const orderCustomerKeys = {
  all: ['orders', 'customer'] as const,
  myOrders: (params?: any) => [...orderCustomerKeys.all, 'me', params] as const,
  detail: (id: string) => [...orderCustomerKeys.all, 'detail', id] as const,
  stripeStatus: () => ['payments', 'stripe', 'status'] as const,
};
