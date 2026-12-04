import React from 'react';
import { HeroCarousel } from './HeroCarousel';
import { CategoryGrid } from './CategoryGrid';
import { DailyDeals } from './DailyDeals';
import { FullWidthPromoBanner } from './FullWidthPromoBanner';
import { BestOfBrandSection } from './BestOfBrandSection';
import { BrandShowcase } from './BrandShowcase';
import { ClubDataCompBanner } from './ClubDataCompBanner';
import { ValuePropsBar } from './ValuePropsBar';

export const HomeView: React.FC = () => {
  return (
    <div className="space-y-10 overflow-x-hidden">
      {/* 1. Carrusel de imágenes de inicio ocupando el ANCHO COMPLETO (Edge to Edge) */}
      <HeroCarousel />

      {/* Main Container Sections */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* 2. Compra por categoría */}
        <CategoryGrid />

        {/* 3. Ofertas de la semana con filtros */}
        <DailyDeals />
      </div>

      {/* 4. Banner de producto ocupando ANCHO COMPLETO (Edge to Edge) */}
      <FullWidthPromoBanner />

      {/* Main Container Sections */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* 5. Lo mejor de tal marca (ASUS ROG / Samsung / Logitech) */}
        <BestOfBrandSection />

        {/* 6. Marcas autorizadas en cards individuales */}
        <BrandShowcase />
      </div>

      {/* 7. Suscríbete ocupando todo el ancho de la pantalla (Edge to Edge) */}
      <ClubDataCompBanner />

      {/* 8. Pilares de confianza y beneficios en CARDS INDEPENDIENTES (Debajo de Suscríbete) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-2 pb-6">
        <ValuePropsBar />
      </div>
    </div>
  );
};
