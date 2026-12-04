import React, { useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { productPublicQueries } from '@/entities/product/api/public/product-public.queries';
import { mapBackendProductToUiProduct } from '@/entities/product/lib/product.mapper';
import { ProductCard } from '@/entities/product';
import { SectionHeader } from '@/shared/ui';
import { ChevronRight } from 'lucide-react';

export const DailyDeals: React.FC = () => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const { data: response } = useQuery(productPublicQueries.list({ limit: 12 }));
  const deals = (response?.data || []).map(mapBackendProductToUiProduct);

  const handleScrollRight = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      const scrollStep = 300; // ~1 card width
      if (scrollLeft + clientWidth >= scrollWidth - 20) {
        scrollContainerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        scrollContainerRef.current.scrollBy({ left: scrollStep, behavior: 'smooth' });
      }
    }
  };

  return (
    <section className="py-2">
      {/* Section Header with single right arrow button to advance */}
      <SectionHeader
        prefix="Ofertas de la"
        highlight="semana"
        subtitle="Equipos y periféricos con los mejores descuentos y disponibilidad inmediata en stock."
        action={
          <button
            onClick={handleScrollRight}
            aria-label="Ver más ofertas a la derecha"
            title="Ver más ofertas"
            className="w-10 h-10 rounded-full flex items-center justify-center bg-[#09090B] hover:bg-[#FF3B1E] text-white shadow-md transition-all duration-200 cursor-pointer active:scale-95 shrink-0"
          >
            <ChevronRight className="w-5 h-5 stroke-[2.5]" />
          </button>
        }
      />

      {/* Single Row Carousel with Right Navigation Arrow */}
      <div className="relative group/carousel">
        <div
          ref={scrollContainerRef}
          className="flex items-stretch gap-3.5 sm:gap-4 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth snap-x snap-mandatory"
        >
          {deals.map((product) => (
            <div
              key={product.id}
              className="w-[260px] sm:w-[280px] shrink-0 snap-start flex"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        {/* Floating Right Arrow on carousel for one-click advance */}
        <button
          onClick={handleScrollRight}
          aria-label="Ver más ofertas a la derecha"
          title="Ver más ofertas"
          className="absolute -right-3 sm:-right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white text-slate-900 border border-slate-300 shadow-xl flex items-center justify-center hover:bg-[#FF3B1E] hover:text-white hover:border-[#FF3B1E] transition-all duration-200 cursor-pointer active:scale-95"
        >
          <ChevronRight className="w-6 h-6 stroke-[2.5]" />
        </button>
      </div>
    </section>
  );
};
