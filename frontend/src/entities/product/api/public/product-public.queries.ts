import { queryOptions } from '@tanstack/react-query';
import { productPublicApi, ProductQuery } from './product-public.api';
import { productPublicKeys } from './product-public.keys';

export const productPublicQueries = {
  list: (params?: ProductQuery) =>
    queryOptions({
      queryKey: productPublicKeys.list(params),
      queryFn: () => productPublicApi.searchProducts(params),
      staleTime: 30 * 1000,
    }),

  detail: (idOrSku: string) =>
    queryOptions({
      queryKey: productPublicKeys.detail(idOrSku),
      queryFn: () => productPublicApi.getProductByIdOrSku(idOrSku),
      staleTime: 60 * 1000,
      enabled: Boolean(idOrSku),
    }),

  reviews: (productId: string) =>
    queryOptions({
      queryKey: productPublicKeys.reviews(productId),
      queryFn: () => productPublicApi.getProductReviews(productId, { limit: 50 }),
      staleTime: 15 * 1000,
      enabled: Boolean(productId),
    }),
};
