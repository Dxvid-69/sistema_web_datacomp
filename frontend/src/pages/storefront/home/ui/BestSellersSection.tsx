import React from 'react';
import { useShop } from '@/context/ShopContext';
import { useQuery } from '@tanstack/react-query';
import { productPublicQueries } from '@/entities/product/api/public/product-public.queries';
import { mapBackendProductToUiProduct } from '@/entities/product/lib/product.mapper';
import { ProductCard } from '@/entities/product';
import { ArrowRight } from 'lucide-react';

export const BestSellersSection: React.FC = () => {
  const { navigateTo } = useShop();

  const { data: response } = useQuery(productPublicQueries.list({ limit: 4 }));
  const featured = (response?.data || []).map(mapBackendProductToUiProduct);

  return (
    <section className="py-2">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="w-7 h-1 bg-[#FF3B1E] rounded-full mb-2.5" />
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Los más <span className="text-[#FF3B1E]">vendidos</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Componentes y periféricos con la más alta calificación por entusiastas y profesionales.
          </p>
        </div>

        <button
          onClick={() => navigateTo('catalog')}
          className="text-xs font-semibold text-[#FF3B1E] hover:text-[#09090B] flex items-center gap-1 group transition-colors self-start sm:self-auto"
        >
          <span>Explorar más hardware</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {featured.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};
