import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { productPublicQueries } from '@/entities/product/api/public/product-public.queries';
import { mapBackendProductToUiProduct } from '@/entities/product/lib/product.mapper';
import { ProductCard } from '@/entities/product';
import { SectionHeader } from '@/shared/ui';

export const BestOfBrandSection: React.FC = () => {
  const { data: response } = useQuery(productPublicQueries.list({ brand: 'Logitech', limit: 4 }));
  const logitechProducts = (response?.data || []).map(mapBackendProductToUiProduct);

  if (logitechProducts.length === 0) {
    return null;
  }

  return (
    <section className="py-6 sm:py-10 md:py-12">
      {/* Section Header: Lo mejor de Logitech */}
      <SectionHeader
        prefix="Lo mejor de"
        highlight="Logitech"
        subtitle="Equipamiento profesional de esports, switches mecánicos de bajo perfil y tecnología inalámbrica LIGHTSPEED."
      />

      {/* Enlarged Grid: 2 columns on mobile, 4 on desktop with larger cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-7">
        {logitechProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};
