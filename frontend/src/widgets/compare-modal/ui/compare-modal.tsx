import React from 'react';
import { useShop } from '@/context/ShopContext';
import { ProductVisual } from '@/entities/product';
import { X, Scale, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const CompareModal: React.FC = () => {
  const {
    compareList,
    toggleCompare,
    clearCompare,
    isCompareModalOpen,
    setIsCompareModalOpen,
    addToCart,
    navigateTo
  } = useShop();

  if (!isCompareModalOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-[#FBFBFE]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-zinc-200 text-[#FF3B1E] flex items-center justify-center">
                <Scale className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Comparador Técnico de Hardware
                </h3>
                <p className="text-xs text-slate-500">
                  Comparando {compareList.length} de hasta 4 equipos simultáneamente
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {compareList.length > 0 && (
                <button
                  onClick={clearCompare}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Limpiar todo</span>
                </button>
              )}

              <button
                onClick={() => setIsCompareModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors"
                aria-label="Cerrar modal de comparación"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Comparison Content */}
          <div className="p-6 overflow-x-auto overflow-y-auto flex-1">
            {compareList.length === 0 ? (
              <div className="py-16 text-center">
                <Scale className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h4 className="text-sm font-bold text-slate-700">No hay productos en el comparador</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  Haz clic en el icono de balanza en cualquier tarjeta de producto para comparar sus especificaciones lado a lado.
                </p>
                <button
                  onClick={() => {
                    setIsCompareModalOpen(false);
                    navigateTo('catalog');
                  }}
                  className="mt-4 px-4 py-2 bg-[#09090B] text-white rounded-xl text-xs font-bold shadow-xs hover:bg-[#2B1055] transition-colors"
                >
                  Explorar Catálogo
                </button>
              </div>
            ) : (
              <div className="min-w-[600px]">
                {/* Product Column Cards */}
                <div className="grid grid-cols-4 gap-4 pb-6 border-b border-slate-100">
                  {compareList.map((product) => (
                    <div key={product.id} className="relative flex flex-col bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
                      <button
                        onClick={() => toggleCompare(product)}
                        className="absolute top-2 right-2 p-1 text-slate-400 hover:text-rose-600 rounded-full hover:bg-white"
                        title="Quitar de comparación"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>

                      <div className="w-full h-28 flex items-center justify-center my-1 overflow-hidden">
                        <ProductVisual
                          type={product.visualType}
                          productId={product.id}
                          imageUrl={product.imagen_url || product.images?.[0]}
                          alt={product.name}
                          size="sm"
                        />
                      </div>

                      <span className="text-[10px] font-bold text-zinc-700 uppercase tracking-wider">{product.brand}</span>
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-2 mt-0.5 leading-snug">
                        {product.name}
                      </h4>

                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-sm font-black text-slate-900 tabular-nums">
                          S/ {product.price.toLocaleString()}
                        </span>
                        {product.originalPrice && (
                          <span className="text-[10px] text-slate-400 line-through tabular-nums">
                            S/ {product.originalPrice.toLocaleString()}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => addToCart(product, 1)}
                        className="w-full mt-3 py-1.5 px-2 bg-[#09090B] hover:bg-[#2B1055] text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <ShoppingCart className="w-3 h-3" />
                        <span>Agregar</span>
                      </button>
                    </div>
                  ))}

                  {/* Empty slots placeholders */}
                  {Array.from({ length: 4 - compareList.length }).map((_, idx) => (
                    <div
                      key={idx}
                      className="border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center p-4 text-center text-slate-400 min-h-[200px]"
                    >
                      <Scale className="w-6 h-6 stroke-[1.5] mb-2 opacity-50" />
                      <p className="text-xs font-medium">Espacio libre</p>
                      <span className="text-[10px]">Agrega otro equipo desde el catálogo</span>
                    </div>
                  ))}
                </div>

                {/* Specs rows table */}
                <div className="mt-6 space-y-4 text-xs">
                  <div>
                    <h5 className="font-bold text-slate-900 uppercase text-[11px] tracking-wider mb-2">
                      Garantía & Disponibilidad
                    </h5>
                    <div className="grid grid-cols-4 gap-4 bg-slate-50/70 p-3 rounded-xl">
                      {compareList.map((p) => (
                        <div key={p.id}>
                          <p className="font-semibold text-slate-800">{p.warrantyMonths} meses oficial</p>
                          <p className="text-[11px] text-emerald-600 font-medium">Stock: {p.stock} unidades</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-bold text-slate-900 uppercase text-[11px] tracking-wider mb-2">
                      Puntuación & Reseñas
                    </h5>
                    <div className="grid grid-cols-4 gap-4 bg-slate-50/70 p-3 rounded-xl">
                      {compareList.map((p) => (
                        <div key={p.id}>
                          <p className="font-bold text-slate-800">★ {p.rating.toFixed(1)} / 5.0</p>
                          <p className="text-[11px] text-slate-500">{p.reviewCount} valoraciones</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-bold text-slate-900 uppercase text-[11px] tracking-wider mb-2">
                      Especificaciones Técnicas
                    </h5>
                    <div className="grid grid-cols-4 gap-4 bg-slate-50/70 p-3 rounded-xl">
                      {compareList.map((p) => (
                        <div key={p.id} className="space-y-1.5">
                          {p.specs && p.specs.length > 0 ? (
                            p.specs.slice(0, 6).map((spec, sIdx) => (
                              <div key={sIdx}>
                                <span className="text-[10px] text-slate-400 block font-semibold">{spec.name}</span>
                                <span className="text-[11px] text-slate-700 font-medium">{spec.value}</span>
                              </div>
                            ))
                          ) : (
                            <span className="text-[11px] text-slate-400">Sin especificaciones registradas</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
