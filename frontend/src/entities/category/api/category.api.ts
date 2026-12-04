import { publicClient } from '@/shared/api';

export interface CategoryResponse {
  id: string;
  name: string;
  description?: string | null;
  imagen_url?: string | null;
  active: boolean;
}

export interface SubcategoryResponse {
  id: string;
  categoryId: string;
  categoryName?: string;
  name: string;
  description?: string | null;
  active: boolean;
}

export interface BrandResponse {
  id: string;
  name: string;
  active: boolean;
}

export interface ValidateCouponResponse {
  id: string;
  code: string;
  discountPercentage: number;
  discountAmount: string;
  minimumPurchase: string;
  isValid: boolean;
}

export const categoryApi = {
  async listCategories(): Promise<CategoryResponse[]> {
    const res = await publicClient.get<CategoryResponse[]>('/categories');
    return res.data;
  },

  async listAllSubcategories(categoryFilter?: string): Promise<SubcategoryResponse[]> {
    const res = await publicClient.get<SubcategoryResponse[]>('/subcategories', {
      params: categoryFilter && categoryFilter !== 'all' ? { category: categoryFilter } : undefined,
    });
    return res.data;
  },

  async listSubcategories(categoryIdOrName: string): Promise<SubcategoryResponse[]> {
    const res = await publicClient.get<SubcategoryResponse[]>(`/categories/${encodeURIComponent(categoryIdOrName)}/subcategories`);
    return res.data;
  },

  async listBrands(): Promise<BrandResponse[]> {
    const res = await publicClient.get<BrandResponse[]>('/brands');
    return res.data;
  },

  async validateCoupon(code: string, subtotal: number): Promise<ValidateCouponResponse> {
    const res = await publicClient.post<ValidateCouponResponse>('/promotions/coupons/validate', {
      code: code.trim().toUpperCase(),
      subtotal,
    });
    return res.data;
  },
};
