import { ProductQuery } from './product-public.api';

export const productPublicKeys = {
  all: ['products', 'public'] as const,
  lists: () => [...productPublicKeys.all, 'list'] as const,
  list: (params?: ProductQuery) => [...productPublicKeys.lists(), params] as const,
  details: () => [...productPublicKeys.all, 'detail'] as const,
  detail: (slug: string) => [...productPublicKeys.details(), slug] as const,
  reviews: (productId: string) => [...productPublicKeys.all, 'reviews', productId] as const,
};
