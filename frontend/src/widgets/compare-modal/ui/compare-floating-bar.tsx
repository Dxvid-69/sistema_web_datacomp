import React from 'react';
import { useShop } from '@/context/ShopContext';
import { Scale, X } from 'lucide-react';

export const CompareFloatingBar: React.FC = () => {
  const { compareList, clearCompare, setIsCompareModalOpen } = useShop();

  if (compareList.length === 0) return null;

  return (
    <aside
      aria-label="Barra flotante de comparación de productos"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-xl border border-slate-700/80 flex items-center gap-3 max-w-lg w-auto text-xs animate-in fade-in slide-in-from-bottom-3"
    >
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-lg bg-[#FF3B1E] text-white flex items-center justify-center font-bold text-[11px]">
          {compareList.length}
        </div>
        <span className="font-semibold text-slate-200 hidden sm:inline">
          {compareList.length === 1 ? '1 equipo seleccionado' : `${compareList.length} equipos para comparar`}
        </span>
      </div>

      <div className="flex items-center gap-1.5 overflow-hidden max-w-[140px] sm:max-w-xs">
        {compareList.map((p) => (
          <span
            key={p.id}
            className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md truncate max-w-[100px]"
          >
            {p.brand} {p.sku}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => setIsCompareModalOpen(true)}
          className="bg-[#FF3B1E] hover:bg-[#4F2296] text-white font-bold text-xs px-3 py-1.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
        >
          <Scale className="w-3.5 h-3.5" />
          <span>Comparar ahora</span>
        </button>

        <button
          onClick={clearCompare}
          className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors"
          title="Limpiar lista"
          aria-label="Limpiar lista de comparación"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
