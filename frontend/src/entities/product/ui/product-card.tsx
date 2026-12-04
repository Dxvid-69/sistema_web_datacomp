import React, { useState } from 'react';
import { Product } from '@/shared/types';
import { useShop } from '@/context/ShopContext';
import { ProductVisual } from './product-visual';
import { Star, Heart, Check, Eye } from 'lucide-react';
import { motion } from 'motion/react';

interface ProductCardProps {
  product: Product;
  variant?: 'standard' | 'compact' | 'horizontal' | 'large';
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  variant = 'standard',
  className = ''
}) => {
  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    navigateTo
  } = useShop();

  const isLarge = variant === 'large';
  const [isAdding, setIsAdding] = useState(false);
  const isFavorite = isInWishlist(product.id);
  const lowStockThreshold = Math.max(5, product.stock_minimo ?? 5);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = !isOutOfStock && product.stock <= lowStockThreshold;
  const hasDiscount = Boolean(product.discountPercent && product.discountPercent > 0);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    const added = addToCart(product, 1);
    if (!added) return;
    setIsAdding(true);
    setTimeout(() => {
      setIsAdding(false);
    }, 600);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigateTo('product-detail', { productId: product.id });
  };

  const handleCardClick = () => {
    navigateTo('product-detail', { productId: product.id });
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      onClick={handleCardClick}
      className={`group relative flex flex-col bg-white rounded-xl border border-slate-200/90 hover:border-slate-300 hover:shadow-xl transition-all duration-200 cursor-pointer overflow-hidden justify-between w-full h-full ${
        isLarge ? 'p-4 sm:p-5 lg:p-5.5' : 'p-3.5 sm:p-4'
      } ${className}`}
    >
      <div>
        {/* Top bar: Discount Badge (Ahorrar X%) & Quick Actions */}
        <div className="flex items-center justify-between gap-1 mb-2.5 min-h-[24px]">
          <div>
            {hasDiscount ? (
              <span className={`bg-[#E02424] text-white font-bold px-2.5 py-0.5 rounded-sm tracking-tight shadow-2xs ${
                isLarge ? 'text-xs sm:text-[13px] py-1 px-3' : 'text-[11px] sm:text-xs'
              }`}>
                Ahorrar {product.discountPercent}%
              </span>
            ) : (
              <span />
            )}
          </div>

          <div className="flex items-center gap-1">
            {/* Quick view button */}
            <button
              onClick={handleQuickView}
              aria-label="Vista rápida"
              title="Vista rápida"
              className="p-1.5 rounded-full text-slate-400 hover:text-[#1F85FF] hover:bg-blue-50 transition-colors opacity-0 group-hover:opacity-100"
            >
              <Eye className="w-4 h-4" />
            </button>

            {/* Wishlist toggle */}
            <button
              onClick={handleToggleFavorite}
              aria-label="Agregar a favoritos"
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                isFavorite
                  ? 'text-[#E02424] bg-red-50'
                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-[#E02424]' : ''}`} />
            </button>
          </div>
        </div>

        {/* Product Visual */}
        <div className={`w-full relative flex items-center justify-center bg-zinc-50/70 rounded-xl mb-3.5 group-hover:bg-zinc-100/80 transition-colors overflow-hidden ${
          isLarge ? 'min-h-[165px] sm:min-h-[195px]' : 'min-h-[135px] sm:min-h-[155px]'
        }`}>
          <ProductVisual
            type={product.visualType}
            productId={product.id}
            imageUrl={product.imagen_url || product.images?.[0]}
            alt={product.name}
            size="md"
            variant="light"
          />
        </div>

        {/* Brand in uppercase */}
        <span className={`font-semibold text-slate-500 uppercase tracking-wide block mb-1 ${
          isLarge ? 'text-xs' : 'text-[11px]'
        }`}>
          {product.brand}
        </span>

        {/* Product Title in uppercase bold */}
        <h3 className={`font-bold text-slate-900 group-hover:text-[#1F85FF] transition-colors uppercase tracking-tight leading-snug line-clamp-2 mb-2 ${
          isLarge ? 'text-sm sm:text-[15px] min-h-[42px] sm:min-h-[44px]' : 'text-xs sm:text-[13px] min-h-[36px] sm:min-h-[38px]'
        }`}>
          {product.name}
        </h3>

        {/* Price display: Red when on sale, Blue when regular */}
        <div className="flex items-baseline gap-2 mb-2 flex-wrap">
          {hasDiscount ? (
            <>
              <span className={`font-black text-[#E02424] tabular-nums ${
                isLarge ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
              }`}>
                S/. {product.price.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className={`text-slate-400 line-through tabular-nums font-normal ${
                  isLarge ? 'text-xs sm:text-sm' : 'text-xs'
                }`}>
                  S/. {product.originalPrice.toFixed(2)}
                </span>
              )}
            </>
          ) : (
            <span className={`font-black text-[#1F85FF] tabular-nums ${
              isLarge ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
            }`}>
              S/. {product.price.toFixed(2)}
            </span>
          )}
        </div>

        {/* 5 Stars Rating & Reviews count (Real DB average) */}
        <div className="flex items-center gap-1 mb-2">
          <div className="flex items-center text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-3 h-3 ${
                  product.reviewCount > 0 && i < Math.round(product.rating)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-300'
                }`}
              />
            ))}
          </div>
          {product.reviewCount > 0 ? (
            <span className="text-xs text-slate-500 font-medium ml-1 tabular-nums">
              <strong className="text-slate-700">{product.rating.toFixed(1)}</strong> ({product.reviewCount}{' '}
              {product.reviewCount === 1 ? 'opinión' : 'opiniones'})
            </span>
          ) : (
            <span className="text-xs text-slate-400 font-normal ml-1">
              Sin opiniones
            </span>
          )}
        </div>

        {/* Stock status badge validated against available stock */}
        <div className="mb-3">
          {isOutOfStock ? (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-[11px] font-bold text-rose-700">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-600 shrink-0" />
              <span>Agotado</span>
            </div>
          ) : isLowStock ? (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-700">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
              <span>Poco stock disponible ({product.stock} un.)</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>Disponible ({product.stock} un.)</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Button: Añadir al carrito (Blue) or Agotado (Gray) */}
      <div className="mt-auto pt-1">
        {isOutOfStock ? (
          <button
            disabled
            className={`w-full rounded-md font-bold bg-[#8492A6] text-white flex items-center justify-center cursor-not-allowed text-center transition-colors shadow-2xs ${
              isLarge ? 'py-3 px-4 text-xs sm:text-sm font-extrabold' : 'py-2.5 px-3 text-xs sm:text-sm'
            }`}
          >
            Agotado
          </button>
        ) : (
          <button
            onClick={handleAddToCart}
            disabled={isAdding}
            className={`w-full rounded-md font-bold text-white flex items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer shadow-xs active:scale-[0.98] ${
              isLarge ? 'py-3 px-4 text-xs sm:text-sm font-extrabold' : 'py-2.5 px-3 text-xs sm:text-sm'
            } ${
              isAdding
                ? 'bg-emerald-600'
                : 'bg-[#1F85FF] hover:bg-[#0E6EDB]'
            }`}
          >
            {isAdding ? (
              <>
                <Check className="w-4 h-4" />
                <span>¡Añadido!</span>
              </>
            ) : (
              <span>Añadir al carrito</span>
            )}
          </button>
        )}
      </div>
    </motion.div>
  );
};
