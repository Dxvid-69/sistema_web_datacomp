import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { productPublicQueries } from '@/entities/product/api/public/product-public.queries';
import { mapBackendProductToUiProduct } from '@/entities/product/lib/product.mapper';
import { ProductCard } from '@/entities/product';
import { useShop } from '@/context/ShopContext';
import { ChevronRight } from 'lucide-react';
import { SectionHeader } from '@/shared/ui';
import logitechGLogo from '@/assets/Logitech-G-cyan-01.png';

export const BestOfBrandSection: React.FC = () => {
  const { navigateTo, setFilterState } = useShop();

  const { data: response } = useQuery(productPublicQueries.list({ brand: 'Logitech', limit: 4 }));
  const logitechProducts = (response?.data || []).map(mapBackendProductToUiProduct);

  const handleSeeAllLogitech = () => {
    setFilterState({ brand: ['Logitech'], category: 'all', subCategory: 'all' });
    navigateTo('catalog');
  };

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
        badge={
          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#0F172A] rounded-lg border border-slate-700/60 shadow-sm">
            <img src={logitechGLogo} alt="Logitech G" className="h-4 sm:h-5 w-auto object-contain" />
            <span className="text-[10px] sm:text-xs font-black text-cyan-400 tracking-wider uppercase">G Official</span>
          </div>
        }
        action={
          <button
            onClick={handleSeeAllLogitech}
            className="text-xs sm:text-sm font-bold text-slate-700 hover:text-[#FF3B1E] flex items-center gap-1 transition-colors cursor-pointer group"
          >
            <span>Ver catálogo Logitech</span>
            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        }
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
