import React, { useState } from 'react';
import { useShop } from '@/context/ShopContext';
import { Mail, CheckCircle2, Tag, Gift, Sparkles, Copy, Check } from 'lucide-react';

export const TechPerksBanner: React.FC = () => {
  const { addToast } = useShop();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      addToast('Correo inválido', 'Por favor ingresa un correo electrónico válido.', 'error');
      return;
    }
    setSubscribed(true);
    addToast(
      '¡Bienvenido a la comunidad DataComp!',
      'Usa el cupón GAMER15 para obtener 15% de descuento en tu primer pedido.',
      'success'
    );
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    addToast('Cupón copiado', `Código "${code}" copiado al portapapeles.`, 'info');
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <section className="py-2">
      <div className="rounded-3xl bg-gradient-to-br from-[#09090B] via-[#141418] to-[#0A0A0C] text-white p-6 sm:p-8 relative overflow-hidden border border-zinc-800 shadow-md">
        {/* Ambient glow decoration */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left info & promo */}
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-200 text-[11px] font-bold tracking-wider uppercase">
              <Gift className="w-3.5 h-3.5 text-red-400" />
              <span>Cupones Exclusivos y Novedades</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Únete al Club de Clientes DataComp
            </h3>

            <p className="text-xs sm:text-sm text-zinc-300 max-w-lg leading-relaxed font-normal">
              Recibe avisos de stock inmediato de tarjetas RTX Serie 50, ofertas flash de fin de semana y cupones de descuento directos en tu bandeja.
            </p>

            {/* Coupons Pills */}
            <div className="pt-2 flex items-center gap-2 flex-wrap text-xs">
              <div
                onClick={() => handleCopy('TECH2026')}
                className="cursor-pointer group flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-1.5 rounded-xl transition-all"
              >
                <Tag className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-bold tracking-wider text-amber-300">TECH2026</span>
                <span className="text-[11px] text-zinc-300">10% OFF</span>
                {copiedCode === 'TECH2026' ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3 text-white/50 group-hover:text-white" />
                )}
              </div>

              <div
                onClick={() => handleCopy('GAMER15')}
                className="cursor-pointer group flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-1.5 rounded-xl transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 text-red-400" />
                <span className="font-bold tracking-wider text-red-300">GAMER15</span>
                <span className="text-[11px] text-zinc-300">15% OFF VIP</span>
                {copiedCode === 'GAMER15' ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3 text-white/50 group-hover:text-white" />
                )}
              </div>
            </div>
          </div>

          {/* Right Newsletter Input */}
          <div className="lg:col-span-5 bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10">
            {subscribed ? (
              <div className="text-center py-4 space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <p className="font-bold text-sm text-white">¡Suscripción confirmada!</p>
                <p className="text-xs text-zinc-300">
                  Hemos enviado tus credenciales de cliente prioritario a tu correo.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-3">
                <label htmlFor="newsletter-email" className="block text-xs font-semibold text-zinc-200">
                  Suscríbete y obtén 15% en tu primera compra:
                </label>
                <div className="relative">
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Ingresa tu correo electrónico..."
                    className="w-full pl-9 pr-3 py-2.5 bg-zinc-950/80 border border-zinc-700 rounded-xl text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF3B1E]"
                  />
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#FF3B1E] hover:bg-[#e03016] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Suscribirme y Recibir Cupón
                </button>
                <p className="text-[10px] text-zinc-500 text-center">
                  Sin spam. Puedes cancelar tu suscripción en cualquier momento.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
