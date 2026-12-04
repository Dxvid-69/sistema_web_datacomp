import React, { useState, useEffect } from 'react';
import { useShop } from '@/context/ShopContext';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import bannerAsus from '@/assets/banners/hero-banner-asus-laptop.png';
import bannerPcGamer from '@/assets/banners/hero-banner-pc-gamer.png';
import bannerPerifericos from '@/assets/banners/hero-banner-perifericos.png';

interface BannerSlide {
  id: string;
  image: string;
  title: string;
  category: string;
  view: 'catalog';
}

export const HeroCarousel: React.FC = () => {
  const { navigateTo } = useShop();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const slides: BannerSlide[] = [
    {
      id: 'slide-asus-laptop',
      image: bannerAsus,
      title: 'Laptop ASUS Gamer ROG Strix i7 14th Gen RTX 4070',
      category: 'laptops',
      view: 'catalog'
    },
    {
      id: 'slide-pc-gamer',
      image: bannerPcGamer,
      title: 'PC Gamer DataComp Potencia Sin Límites i7 RTX 4070 Super',
      category: 'computadoras',
      view: 'catalog'
    },
    {
      id: 'slide-perifericos',
      image: bannerPerifericos,
      title: 'Periféricos Gamer Equípate Sin Límites Hasta 10% OFF',
      category: 'perifericos',
      view: 'catalog'
    }
  ];

  // Auto-play cada 6 segundos, se pausa al pasar el mouse por encima
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setDirection(1);
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const prevSlide = () => {
    setDirection(-1);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    setDirection(1);
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const goToSlide = (idx: number) => {
    if (idx === currentSlide) return;
    setDirection(idx > currentSlide ? 1 : -1);
    setCurrentSlide(idx);
  };

  const activeSlide = slides[currentSlide];

  const handleBannerAction = () => {
    if (isDragging) return;
    navigateTo(activeSlide.view, { category: activeSlide.category });
  };

  // Variantes para animación de desplazamiento sin parpadeo negro
  const slideVariants = {
    enter: (dir: number) => ({
      x: dir >= 0 ? '100%' : '-100%',
      opacity: 1,
    }),
    center: {
      x: 0,
      opacity: 1,
      zIndex: 1,
    },
    exit: (dir: number) => ({
      x: dir >= 0 ? '-100%' : '100%',
      opacity: 1,
      zIndex: 0,
    }),
  };

  const handleDragStart = () => {
    setIsDragging(true);
    window.getSelection()?.removeAllRanges();
  };

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: { offset: { x: number; y: number }; velocity: { x: number; y: number } }
  ) => {
    window.getSelection()?.removeAllRanges();
    setTimeout(() => setIsDragging(false), 80);
    const offsetThreshold = 40;
    const velocityThreshold = 400;

    // Arrastre hacia la izquierda -> siguiente slide
    if (info.offset.x < -offsetThreshold || info.velocity.x < -velocityThreshold) {
      nextSlide();
    }
    // Arrastre hacia la derecha -> slide anterior
    else if (info.offset.x > offsetThreshold || info.velocity.x > velocityThreshold) {
      prevSlide();
    }
  };

  return (
    <section
      className="w-full relative overflow-hidden bg-[#09090B] select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Container ocupando el 100% del ancho de la pantalla (Edge-to-Edge) con soporte de arrastre */}
      <div
        onClick={handleBannerAction}
        className="relative w-full h-[260px] sm:h-[340px] md:h-[420px] lg:h-[480px] xl:h-[520px] 2xl:h-[560px] cursor-grab active:cursor-grabbing overflow-hidden bg-black flex items-center justify-center select-none"
      >
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={activeSlide.id}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: 'spring', stiffness: 280, damping: 30 },
              opacity: { duration: 0.15 }
            }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            className="absolute inset-0 w-full h-full"
          >
            <img
              src={activeSlide.image}
              alt={activeSlide.title}
              className="w-full h-full object-cover object-center select-none pointer-events-none"
              draggable={false}
              loading="eager"
            />
          </motion.div>
        </AnimatePresence>

        {/* 1. Botón de navegación lateral izquierdo (Atrás) pegado al borde lateral */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            prevSlide();
          }}
          aria-label="Banner anterior"
          title="Anterior"
          className="absolute left-2 sm:left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-[#FF3B1E] text-white flex items-center justify-center transition-all duration-200 cursor-pointer border border-white/20 backdrop-blur-md shadow-2xl hover:scale-110 active:scale-95 group"
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5] transition-transform group-hover:-translate-x-0.5" />
        </button>

        {/* 2. Botón de navegación lateral derecho (Delante) pegado al borde lateral */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            nextSlide();
          }}
          aria-label="Siguiente banner"
          title="Siguiente"
          className="absolute right-2 sm:right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-[#FF3B1E] text-white flex items-center justify-center transition-all duration-200 cursor-pointer border border-white/20 backdrop-blur-md shadow-2xl hover:scale-110 active:scale-95 group"
        >
          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5] transition-transform group-hover:translate-x-0.5" />
        </button>

        {/* 3. Botón "Más información" en la esquina inferior izquierda */}
        <div className="absolute bottom-3 sm:bottom-4 lg:bottom-6 left-3 sm:left-6 lg:left-10 z-20">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleBannerAction();
            }}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-1.5 sm:py-2.5 rounded-full bg-[#09090B]/85 hover:bg-[#FF3B1E] text-white font-extrabold text-[11px] sm:text-xs md:text-sm tracking-wide shadow-2xl border border-white/20 backdrop-blur-md transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer group"
          >
            <span>Más información</span>
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5] transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* 4. Indicadores de posición (Circulitos) centrados en el medio inferior */}
        <div className="absolute bottom-3 sm:bottom-4 lg:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-black/50 px-3.5 py-1.5 rounded-full backdrop-blur-md border border-white/15 shadow-xl">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToSlide(idx);
              }}
              className={`rounded-full transition-all duration-300 cursor-pointer ${
                currentSlide === idx
                  ? 'w-7 sm:w-8 h-2 sm:h-2.5 bg-[#FF3B1E] shadow-sm'
                  : 'w-2 sm:w-2.5 h-2 sm:h-2.5 bg-white/50 hover:bg-white/80'
              }`}
              aria-label={`Ir al banner ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
