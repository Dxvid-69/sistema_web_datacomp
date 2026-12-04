import React, { useState } from 'react';
import { useShop } from '@/context/ShopContext';
import { ProductVisual } from '@/entities/product';
import {
  X,
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
  ShoppingCart,
  Heart,
  Scale,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
    toggleCompare,
    isComparing,
    navigateTo
  } = useShop();

  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const isFavorite = isInWishlist(product.id);
  const comparing = isComparing(product.id);
  const savings = product.originalPrice ? product.originalPrice - product.price : 0;

  const handleAddToCart = () => {
    if (added || product.stock <= 0) return;
    const ok = addToCart(product, qty);
    if (!ok) return;
    setAdded(true);
    setTimeout(() => setAdded(false), 900);
  };

  const handleFullDetail = () => {
    setQuickViewProduct(null);
    navigateTo('product-detail', { productId: product.id });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col md:flex-row max-h-[90vh]"
        >
          {/* Close button */}
          <button
            onClick={() => setQuickViewProduct(null)}
            className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors"
            aria-label="Cerrar vista rápida"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Left: Product Visual Presentation */}
          <div className="md:w-1/2 bg-gradient-to-b from-[#F7F6FD] to-[#F1EFFB] p-6 flex flex-col items-center justify-center relative border-b md:border-b-0 md:border-r border-slate-100">
            {product.discountPercent && product.discountPercent > 0 && (
              <span className="absolute top-4 left-4 bg-[#FF3B1E] text-white text-[11px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-2xs">
                -{product.discountPercent}% OFF
              </span>
            )}

            <div className="w-full py-4 flex items-center justify-center">
              <ProductVisual
                type={product.visualType}
                productId={product.id}
                imageUrl={product.imagen_url || product.images?.[0]}
                alt={product.name}
                size="lg"
                variant="light"
              />
            </div>

            <p className="text-[11px] text-slate-400 font-medium mt-2">
              SKU: {product.sku}
            </p>
          </div>

          {/* Right: Product Details & Fast Actions */}
          <div className="md:w-1/2 p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              {/* Brand and category */}
              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mb-1.5">
                <span className="font-bold text-[#09090B] uppercase tracking-wider">{product.brand}</span>
                <span>·</span>
                <span>{product.subCategory || 'Hardware Oficial'}</span>
              </div>

              {/* Title */}
              <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                {product.name}
              </h2>

              {/* Stars & Rating */}
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < Math.floor(product.rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-slate-800">{product.rating.toFixed(1)}</span>
                <span className="text-xs text-slate-400">({product.reviewCount} reseñas verificadas)</span>
              </div>

              {/* Price & Savings */}
              <div className="mt-4 p-3 rounded-2xl bg-zinc-100/60 border border-zinc-200 flex items-baseline justify-between">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-slate-900 tabular-nums">
                      S/ {product.price.toLocaleString()}
                    </span>
                    {product.originalPrice && (
                      <span className="text-xs text-slate-400 line-through tabular-nums">
                        S/ {product.originalPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                  {savings > 0 && (
                    <p className="text-xs text-[#FF3B1E] font-semibold mt-0.5">
                      Ahorro directo de S/ {savings.toLocaleString()}
                    </p>
                  )}
                </div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                  Stock: {product.stock} un.
                </span>
              </div>

              {/* Short Specs / Highlights list */}
              <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                <p className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">
                  Aspectos Clave:
                </p>
                {product.highlights.slice(0, 3).map((hl, idx) => (
                  <div key={idx} className="flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF3B1E] shrink-0 mt-1.5" />
                    <span className="line-clamp-1">{hl}</span>
                  </div>
                ))}
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] text-slate-600">
                <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl">
                  <ShieldCheck className="w-4 h-4 text-[#FF3B1E] shrink-0" />
                  <span>{product.warrantyMonths} meses garantía oficial</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl">
                  <Truck className="w-4 h-4 text-[#FF3B1E] shrink-0" />
                  <span>Envío express Perú</span>
                </div>
              </div>
            </div>

            {/* Actions Bottom Bar */}
            <div className="pt-5 border-t border-slate-100 mt-4 space-y-2.5">
              <div className="flex items-center gap-2">
                {/* Quantity picker */}
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200"
                  >
                    -
                  </button>
                  <span className="px-3 py-2 text-xs font-bold text-slate-800 tabular-nums">
                    {qty}
                  </span>
                  <button
                    onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                    className="px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200"
                  >
                    +
                  </button>
                </div>

                {/* Add to cart */}
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock <= 0}
                  className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                    product.stock <= 0
                      ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                      : added
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#09090B] hover:bg-[#2B1055] text-white shadow-xs cursor-pointer'
                  }`}
                >
                  {product.stock <= 0 ? (
                    <span>Agotado</span>
                  ) : added ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>¡Agregado al Carrito!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      <span>Agregar al Pedido</span>
                    </>
                  )}
                </button>

                {/* Wishlist toggle */}
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`p-2.5 rounded-xl border transition-colors ${
                    isFavorite
                      ? 'border-red-200 bg-red-50 text-[#FF3B1E]'
                      : 'border-slate-200 hover:bg-slate-100 text-slate-500'
                  }`}
                  aria-label="Favoritos"
                >
                  <Heart className={`w-4 h-4 ${isFavorite ? 'fill-[#FF3B1E]' : ''}`} />
                </button>

                {/* Compare toggle */}
                <button
                  onClick={() => toggleCompare(product)}
                  className={`p-2.5 rounded-xl border transition-colors ${
                    comparing
                      ? 'border-zinc-400 bg-zinc-100 text-[#FF3B1E]'
                      : 'border-slate-200 hover:bg-slate-100 text-slate-500'
                  }`}
                  title="Comparar ficha técnica"
                  aria-label="Comparar"
                >
                  <Scale className="w-4 h-4" />
                </button>
              </div>

              {/* Full details link */}
              <button
                onClick={handleFullDetail}
                className="w-full text-center text-xs font-semibold text-[#FF3B1E] hover:text-[#09090B] flex items-center justify-center gap-1.5 py-1 transition-colors"
              >
                <span>Ver ficha técnica completa y opiniones</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
