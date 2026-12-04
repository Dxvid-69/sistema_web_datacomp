import React from 'react';
import { Truck, ShieldCheck, Lock, Headphones } from 'lucide-react';

export const ValuePropsBar: React.FC = () => {
  const perks = [
    {
      icon: Truck,
      title: 'Envíos a todo el Perú',
      subtitle: 'Despacho expresso con Shalom y recojo oficial',
      color: 'text-[#FF3B1E] bg-red-50'
    },
    {
      icon: ShieldCheck,
      title: 'Garantía oficial',
      subtitle: 'Directa con marcas certificadas',
      color: 'text-[#09090B] bg-zinc-100'
    },
    {
      icon: Lock,
      title: 'Pago 100% seguro',
      subtitle: 'Tarjetas, Yape, Plin y transferencias',
      color: 'text-[#FF3B1E] bg-red-50'
    },
    {
      icon: Headphones,
      title: 'Asesoría experta',
      subtitle: 'Técnicos especialistas en hardware',
      color: 'text-[#09090B] bg-zinc-100'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {perks.map((p, idx) => (
        <div
          key={idx}
          className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-red-200 transition-all flex items-center gap-3.5 group"
        >
          <div className={`w-11 h-11 rounded-2xl ${p.color} flex items-center justify-center shrink-0 transition-transform group-hover:scale-105`}>
            <p.icon className="w-5 h-5 stroke-[1.8]" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-xs sm:text-sm leading-tight">
              {p.title}
            </h4>
            <p className="text-[11px] text-slate-500 mt-1 leading-tight">
              {p.subtitle}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
