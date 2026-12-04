import React from 'react';
import { useShop } from '@/context/ShopContext';
import { motion } from 'motion/react';
import { ShieldCheck } from 'lucide-react';

import asusLogo from '@/assets/asus_logo_icon_168565.png';
import lenovoLogo from '@/assets/lenovo.png';
import hpLogo from '@/assets/hp.png';
import nvidiaLogo from '@/assets/nvidia.png';
import amdLogo from '@/assets/amd.png';
import intelLogo from '@/assets/intel.png';
import samsungLogo from '@/assets/samsung.png';
import kingstonLogo from '@/assets/Kingston-logo.png';
import logitechLogo from '@/assets/Logitech-G-cyan-01.png';
import corsairLogo from '@/assets/CORSAIRLogo2020_stack_K.png';
import msiLogo from '@/assets/MSI-Logo.png';
import razerLogo from '@/assets/logo-Razer.png';
import steelseriesLogo from '@/assets/steelseries.png';
import lgLogo from '@/assets/lg.png';

interface BrandCardItem {
  id: string;
  name: string;
  image: string;
}

export const BrandShowcase: React.FC = () => {
  const { navigateTo, setFilterState } = useShop();

  const brands: BrandCardItem[] = [
    { id: 'ASUS', name: 'ASUS', image: asusLogo },
    { id: 'Lenovo', name: 'Lenovo', image: lenovoLogo },
    { id: 'HP', name: 'HP', image: hpLogo },
    { id: 'NVIDIA', name: 'NVIDIA', image: nvidiaLogo },
    { id: 'AMD', name: 'AMD', image: amdLogo },
    { id: 'Intel', name: 'Intel', image: intelLogo },
    { id: 'Samsung', name: 'Samsung', image: samsungLogo },
    { id: 'Kingston', name: 'Kingston', image: kingstonLogo },
    { id: 'Logitech', name: 'Logitech', image: logitechLogo },
    { id: 'Corsair', name: 'Corsair', image: corsairLogo },
    { id: 'MSI', name: 'MSI', image: msiLogo },
    { id: 'Razer', name: 'Razer', image: razerLogo },
    { id: 'SteelSeries', name: 'SteelSeries', image: steelseriesLogo },
    { id: 'LG', name: 'LG', image: lgLogo }
  ];

  const handleBrandClick = (brandName: string) => {
    setFilterState({ brand: [brandName], category: 'all' });
    navigateTo('catalog');
  };

  return (
    <section className="py-4">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          {/* Top red accent dash */}
          <div className="w-7 h-1 bg-[#FF3B1E] rounded-full mb-2.5" />

          {/* Title: 'Marcas' in dark black, 'autorizadas' in vibrant brand red */}
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Marcas <span className="text-[#FF3B1E]">autorizadas</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Garantía directa de fábrica y soporte oficial para el Perú.
          </p>
        </div>

        {/* Right Green Shield Badge */}
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200/80 shadow-2xs self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Garantía Oficial de 1 a 5 años</span>
        </div>
      </div>

      {/* Grid of 14 Separate Brand Cards: Only Images, No Text, No Buttons, Clean Neutral Borders */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3 sm:gap-4">
        {brands.map((brand) => (
          <motion.button
            key={brand.id}
            whileHover={{ y: -3 }}
            transition={{ duration: 0.15 }}
            onClick={() => handleBrandClick(brand.id)}
            className="bg-white rounded-2xl border border-slate-200/90 hover:border-red-300 p-4 sm:p-5 flex items-center justify-center text-center shadow-2xs hover:shadow-md transition-all cursor-pointer group h-20 sm:h-24"
            aria-label={`Ver productos de ${brand.name}`}
            title={brand.name}
          >
            <img
              src={brand.image}
              alt={`Logo de ${brand.name}`}
              className="max-w-full max-h-10 sm:max-h-12 object-contain filter group-hover:scale-105 transition-transform duration-200"
              loading="lazy"
            />
          </motion.button>
        ))}
      </div>
    </section>
  );
};
