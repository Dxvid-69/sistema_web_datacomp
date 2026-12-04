import React from 'react';
import { useShop } from '@/context/ShopContext';
import { ChevronRight } from 'lucide-react';
import bannerMouseAtk from '@/assets/banners/banner-mouse-atk-full.png';

export const FullWidthPromoBanner: React.FC = () => {
  const { navigateTo } = useShop();

  const handleBannerClick = () => {
    navigateTo('catalog', { category: 'perifericos', subCategory: 'mouse' });
  };

  return (
    <section className="w-full relative overflow-hidden bg-[#0A0D14] cursor-pointer group select-none border-y border-zinc-800/80 shadow-md my-2">
      {/* Container con altura calibrada responsiva para preservar la proporción sin deformación ni recorte agresivo */}
      <div
        onClick={handleBannerClick}
        className="relative w-full h-[220px] sm:h-[300px] md:h-[380px] lg:h-[440px] xl:h-[480px] 2xl:h-[540px] overflow-hidden flex items-center justify-center bg-[#09090B]"
      >
        <img
          src={bannerMouseAtk}
          alt="Nuevos Ingresos Mouse ATK Gear - Precisión Competitiva"
          className="w-full h-full object-cover object-center select-none pointer-events-none transition-transform duration-700 ease-out group-hover:scale-[1.015]"
          loading="lazy"
          draggable={false}
        />

        {/* Botón de acción flotante en la esquina inferior derecha */}
        <div className="absolute bottom-3 sm:bottom-6 right-3 sm:right-8 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleBannerClick();
            }}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 sm:py-3 rounded-full bg-[#FF3B1E] hover:bg-[#E03016] text-white font-extrabold text-xs sm:text-sm tracking-wide shadow-2xl shadow-black/50 border border-white/20 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-xs"
          >
            <span>Explorar Mouse Gaming</span>
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </section>
  );
};
