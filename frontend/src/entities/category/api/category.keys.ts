export const categoryKeys = {
  all: ['categories'] as const,
  list: () => [...categoryKeys.all, 'list'] as const,
  subcategories: (slug: string) => [...categoryKeys.all, 'subcategories', slug] as const,
};
