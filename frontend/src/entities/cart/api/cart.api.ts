import { customerClient } from '@/shared/api';
import { components } from '@/shared/api/generated/schema';

export type AddCartItemRequest = components['schemas']['AddCartItemRequestDto'];
export type UpdateCartItemRequest = components['schemas']['UpdateCartItemRequestDto'];
export type MergeCartRequest = components['schemas']['MergeCartRequestDto'];

export interface CartItemDto {
  id: string;
  productId: string;
  sku: string;
  productName: string;
  imagen_url?: string | null;
  mainImageUrl?: string;
  unitPrice: string;
  discountPercentage?: number;
  discountAmount?: string;
  quantity: number;
  totalPrice: string;
  availableStock?: number;
}

export interface CartSummaryDto {
  id: string;
  guestToken?: string;
  status: string;
  subtotal: string;
  total: string;
  totalItems: number;
  items: CartItemDto[];
}

export const cartApi = {
  async getOrCreateCart(): Promise<CartSummaryDto> {
    const res = await customerClient.post<CartSummaryDto>('/carts');
    return res.data;
  },

  async getCart(cartId: string, coupon?: string): Promise<CartSummaryDto> {
    const res = await customerClient.get<CartSummaryDto>(`/carts/${cartId}`, {
      params: coupon ? { coupon } : undefined,
    });
    return res.data;
  },

  async addItem(cartId: string, data: AddCartItemRequest): Promise<CartSummaryDto> {
    const res = await customerClient.post<CartSummaryDto>(`/carts/${cartId}/items`, data);
    return res.data;
  },

  async updateItem(cartId: string, itemId: string, data: UpdateCartItemRequest): Promise<CartSummaryDto> {
    const res = await customerClient.patch<CartSummaryDto>(`/carts/${cartId}/items/${itemId}`, data);
    return res.data;
  },

  async removeItem(cartId: string, itemId: string): Promise<CartSummaryDto> {
    const res = await customerClient.delete<CartSummaryDto>(`/carts/${cartId}/items/${itemId}`);
    return res.data;
  },

  async mergeCart(data: MergeCartRequest): Promise<CartSummaryDto> {
    const res = await customerClient.post<CartSummaryDto>('/carts/merge', data);
    return res.data;
  },

  async listFavorites(): Promise<Array<{ productId: string }>> {
    const res = await customerClient.get<any[]>('/customers/me/favorites');
    return Array.isArray(res.data) ? res.data : [];
  },

  async addFavorite(productId: string): Promise<void> {
    await customerClient.post(`/customers/me/favorites/${productId}`);
  },

  async removeFavorite(productId: string): Promise<void> {
    await customerClient.delete(`/customers/me/favorites/${productId}`);
  },
};

export const cartKeys = {
  all: ['cart'] as const,
  detail: (id?: string) => [...cartKeys.all, 'detail', id] as const,
};
