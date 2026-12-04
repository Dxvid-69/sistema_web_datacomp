import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useShop } from '@/context/ShopContext';
import { categoryApi } from '@/entities/category/api/category.api';
import { motion } from 'motion/react';
import { SectionHeader } from '@/shared/ui';
import {
  Laptop,
  Monitor,
  Headphones,
  Package,
  Cpu,
  Wifi,
  ChevronRight
} from 'lucide-react';

const ICON_BY_NAME: Record<string, React.ElementType> = {
  computadoras: Monitor,
  laptops: Laptop,
  periféricos: Headphones,
  perifericos: Headphones,
  accesorios: Package,
  componentes: Cpu,
  redes: Wifi,
};

export const CategoryGrid: React.FC = () => {
  const { navigateTo } = useShop();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const { data: liveCategories = [] } = useQuery({
    queryKey: ['categories', 'list'],
    queryFn: () => categoryApi.listCategories(),
    staleTime: 5 * 60 * 1000,
  });

  return (
    <section className="py-6 sm:py-8 md:py-10">
      <SectionHeader
        prefix="Compra por"
        highlight="categoría"
        subtitle="Explora nuestras categorías oficiales con productos verificados y garantía directa."
        action={
          <button
            onClick={() => navigateTo('catalog')}
            className="text-xs sm:text-sm font-bold text-slate-700 hover:text-[#FF3B1E] flex items-center gap-1 transition-colors cursor-pointer group"
          >
            <span>Ver todas</span>
            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        }
      />

      {/* Grid of Large Round Circular Category Cards con imagen_url centrada */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6 justify-items-center">
        {liveCategories.map((cat) => {
          const Icon = ICON_BY_NAME[cat.name.toLowerCase()] || Package;
          const hasValidImage = Boolean(cat.imagen_url) && !failedImages[cat.id];
          return (
            <motion.button
              key={cat.id}
              whileHover={{ y: -5 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              onClick={() => navigateTo('catalog', { category: cat.name })}
              className="group flex flex-col items-center text-center cursor-pointer focus:outline-none w-full max-w-[140px]"
            >
              {/* Large Circular Round Card */}
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full aspect-square bg-white border-2 border-slate-200/90 shadow-sm group-hover:border-[#FF3B1E] group-hover:shadow-xl group-hover:shadow-red-500/10 flex items-center justify-center transition-all duration-300 overflow-hidden group-hover:scale-105">
                {hasValidImage ? (
                  <img
                    src={cat.imagen_url!}
                    alt={cat.name}
                    loading="lazy"
                    onError={() => setFailedImages((prev) => ({ ...prev, [cat.id]: true }))}
                    className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-110"
                  />
                ) : (
                  <>
                    <div className="absolute inset-0 rounded-full bg-gradient-to-b from-slate-50/60 to-white group-hover:from-red-50/60 group-hover:to-white transition-colors duration-300" />
                    <div className="relative z-10 w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 rounded-full bg-zinc-100/80 group-hover:bg-red-50 flex items-center justify-center transition-all duration-300">
                      <Icon className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 stroke-[1.8] text-[#09090B] group-hover:text-[#FF3B1E] group-hover:scale-110 transition-all duration-300" />
                    </div>
                  </>
                )}
              </div>

              {/* Category Name Label below circular card */}
              <span className="mt-3 text-xs sm:text-[13px] font-extrabold text-slate-800 group-hover:text-[#FF3B1E] transition-colors leading-tight text-center line-clamp-2 px-1">
                {cat.name}
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};
