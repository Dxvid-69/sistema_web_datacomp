import { publicClient, customerClient, PaginatedResponse } from '@/shared/api';

export interface ProductQuery {
  page?: number;
  limit?: number;
  category?: string;
  subcategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sort?: string;
  inStock?: string;
  onSale?: string;
}

export interface ProductSummaryDto {
  id: string;
  sku: string;
  name: string;
  imagen_url: string | null;
  salePrice: string;
  discount: string;
  finalPrice: string;
  brand: string | null;
  category: string;
  categorySlug: string;
  subcategory: string;
  subcategorySlug: string;
  mainImageUrl: string | null;
  availableStock: number;
  description?: string | null;
  rating?: number;
  reviewCount?: number;
}

export interface ProductDetailDto extends ProductSummaryDto {
  weightKg: string | null;
  warrantyMonths: number | null;
  images: { id: string; url: string; altText: string | null; position: number }[];
  specifications: { name: string; value: string; group: string | null; unit: string | null }[];
}

export interface ProductReviewDto {
  id: string;
  productId: string;
  customerName: string;
  isVerifiedPurchase: boolean;
  rating: number;
  title?: string;
  comment: string;
  status: string;
  createdAt: string;
}

export interface ProductReviewsResponse extends PaginatedResponse<ProductReviewDto> {
  averageRating: number;
  totalReviews: number;
  ratingBreakdown?: Record<number, number>;
}

export interface CreateProductReviewInput {
  productId: string;
  rating: number;
  title?: string;
  comment: string;
}

export const productPublicApi = {
  async searchProducts(params?: ProductQuery): Promise<PaginatedResponse<ProductSummaryDto>> {
    const cleanParams: Record<string, any> = {};
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== '' && v !== 'all') {
          cleanParams[k] = v;
        }
      }
    }
    const res = await publicClient.get<PaginatedResponse<ProductSummaryDto>>('/products', {
      params: cleanParams,
    });
    return res.data;
  },

  async getProductByIdOrSku(idOrSku: string): Promise<ProductDetailDto> {
    const res = await publicClient.get<ProductDetailDto>(`/products/${encodeURIComponent(idOrSku)}`);
    return res.data;
  },

  async getProductReviews(
    productId: string,
    params?: { page?: number; limit?: number }
  ): Promise<ProductReviewsResponse> {
    const res = await publicClient.get<ProductReviewsResponse>(
      `/reviews/product/${encodeURIComponent(productId)}`,
      { params: { limit: 50, ...params } }
    );
    return res.data;
  },

  async createReview(data: CreateProductReviewInput): Promise<ProductReviewDto> {
    const res = await customerClient.post<ProductReviewDto>('/reviews', data);
    return res.data;
  },
};
