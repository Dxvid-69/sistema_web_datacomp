import React, { useState } from 'react';
import { useShop } from '@/context/ShopContext';
import discountImg from '@/assets/newsletter-discount.png';
import { Mail, CheckCircle2 } from 'lucide-react';

export const ClubDataCompBanner: React.FC = () => {
  const { addToast } = useShop();
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      addToast('Correo Inválido', 'Por favor ingresa un correo electrónico válido.', 'error');
      return;
    }
    setIsSubscribed(true);
    addToast(
      '¡Bienvenido a DataComp Store!',
      'Te enviamos un cupón de bienvenida con 15% de descuento a tu correo.',
      'success'
    );
    setEmail('');
    setTimeout(() => setIsSubscribed(false), 5000);
  };

  return (
    <div className="w-full bg-[#09090B] text-white py-10 sm:py-14 relative overflow-hidden border-t border-b border-zinc-800 my-6">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-[#00D4FF]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-[#FF3B1E]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
        {/* Left / Center Content */}
        <div className="flex-1 max-w-xl text-center lg:text-left space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[#00D4FF] text-xs font-bold uppercase tracking-wider mb-1">
            <Mail className="w-3.5 h-3.5" />
            <span>Beneficio Exclusivo</span>
          </div>

          <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-tight">
            Suscríbete a <span className="text-[#00D4FF]">DataComp</span> Store
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
            Déjanos tu email y recibe de inmediato un cupón exclusivo con <strong className="text-white font-bold">15% de descuento</strong> para tu primera compra, además de ofertas flash anticipadas.
          </p>

          {/* Form with Input + Blue Button */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-2.5 pt-3 max-w-md mx-auto lg:mx-0"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Ingresa tu correo electrónico..."
              className="w-full px-4 py-3 bg-white text-slate-900 rounded-xl text-xs sm:text-sm outline-none placeholder:text-slate-400 font-medium shadow-sm focus:ring-2 focus:ring-[#00D4FF]"
            />
            <button
              type="submit"
              className="w-full sm:w-auto bg-[#1F85FF] hover:bg-[#0E6EDB] text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl shadow-md transition-all active:scale-95 cursor-pointer shrink-0"
            >
              {isSubscribed ? '¡Suscrito!' : 'Suscribirse'}
            </button>
          </form>

          {isSubscribed && (
            <p className="text-xs text-emerald-400 font-semibold flex items-center justify-center lg:justify-start gap-1.5 pt-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>¡Revisa tu bandeja de entrada para canjear tu 15% OFF!</span>
            </p>
          )}
        </div>

        {/* Right Graphic: 3D Glowing Discount Newsletter Illustration */}
        <div className="shrink-0 relative w-full sm:w-auto flex items-center justify-center">
          <div className="relative w-64 sm:w-80 md:w-96 flex items-center justify-center">
            {/* Ambient cyan/blue glow behind the 3D illustration */}
            <div className="absolute inset-0 bg-blue-600/20 rounded-full blur-3xl pointer-events-none transform scale-90" />
            
            <img
              src={discountImg}
              alt="Cupones y descuentos exclusivos DataComp"
              className="relative z-10 w-full h-auto max-h-60 sm:max-h-72 md:max-h-80 object-contain drop-shadow-[0_15px_35px_rgba(0,119,255,0.35)] transition-transform duration-300 hover:scale-105"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
