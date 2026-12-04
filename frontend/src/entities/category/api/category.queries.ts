import { queryOptions } from '@tanstack/react-query';
import { categoryApi } from './category.api';
import { categoryKeys } from './category.keys';

export const categoryQueries = {
  list: () =>
    queryOptions({
      queryKey: categoryKeys.list(),
      queryFn: () => categoryApi.listCategories(),
      staleTime: 10 * 60 * 1000,
    }),

  subcategories: (slug: string) =>
    queryOptions({
      queryKey: categoryKeys.subcategories(slug),
      queryFn: () => categoryApi.listSubcategories(slug),
      staleTime: 10 * 60 * 1000,
      enabled: Boolean(slug),
    }),
};
