import React, { useState } from 'react';
import { useShop } from '@/context/ShopContext';
import { useAuth } from '@/context/AuthContext';
import { ProductVisual } from '@/entities/product';
import { operationsApi } from '@/entities/operations/api/operations.api';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ChevronRight,
  ChevronLeft,
  Lock,
  Tag,
  FileDown
} from 'lucide-react';

export const CartView: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const {
    cart,
    removeFromCart,
    updateQuantity,
    cartSubtotal,
    cartDiscount,
    cartTotal,
    navigateTo,
    applyCoupon,
    couponCode,
    addToast
  } = useShop();
  const [isDownloadingQuote, setIsDownloadingQuote] = useState(false);

  const handleDownloadQuote = async () => {
    if (cart.length === 0) return;
    setIsDownloadingQuote(true);
    try {
      await operationsApi.downloadQuotePdf({
        customerName: user ? `${user.firstName} ${user.lastName}`.trim() : undefined,
        documentNumber: user?.documentNumber || undefined,
        items: cart.map((c) => ({
          sku: c.product.sku,
          name: c.product.name,
          quantity: c.quantity,
          unitPrice: c.product.price,
        })),
      });
      addToast('Cotización descargada', 'Se generó tu cotización formal DataComp en PDF.', 'success');
    } catch {
      addToast('Error', 'No se pudo generar la cotización en PDF.', 'error');
    } finally {
      setIsDownloadingQuote(false);
    }
  };

  const [inputCoupon, setInputCoupon] = useState('');
  const [couponError, setCouponError] = useState('');

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCoupon.trim()) return;
    const res = await applyCoupon(inputCoupon);
    if (!res.success) {
      setCouponError(res.message);
    } else {
      setCouponError('');
      setInputCoupon('');
    }
  };

  const handleApplyQuickCoupon = async (code: string) => {
    const res = await applyCoupon(code);
    if (!res.success) {
      setCouponError(res.message);
    } else {
      setCouponError('');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-zinc-100 flex items-center justify-center text-[#FF3B1E] mx-auto">
          <Lock className="w-9 h-9" />
        </div>
        <h1 className="text-2xl font-black text-slate-900">Inicia sesión para ver tu carrito</h1>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          Para agregar productos, visualizar tu carrito de compras y finalizar tus pedidos debes autenticarte con tu cuenta de cliente.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => navigateTo('login')}
            className="bg-[#09090B] hover:bg-[#18181B] text-white font-bold text-xs px-6 py-3 rounded-full cursor-pointer"
          >
            Iniciar Sesión
          </button>
          <button
            onClick={() => navigateTo('catalog')}
            className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-xs px-6 py-3 rounded-full cursor-pointer"
          >
            Seguir viendo catálogo
          </button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-zinc-100 flex items-center justify-center text-[#FF3B1E] mx-auto mb-4">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-black text-slate-900 mb-2">Tu carrito está vacío</h1>
        <p className="text-sm text-slate-500 max-w-md mx-auto mb-8">
          Aún no has agregado artículos a tu pedido. Explora nuestro catálogo con despacho a todo el Perú por Shalom.
        </p>
        <button
          onClick={() => navigateTo('catalog')}
          className="bg-[#09090B] hover:bg-[#18181B] text-white font-bold text-xs uppercase tracking-wider px-8 py-3.5 rounded-full shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
        >
          <span>Explorar Catálogo</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
      {/* 3-Step Stepper Header */}
      <div className="flex items-center justify-center gap-3 sm:gap-6 text-xs font-bold text-slate-500">
        <div className="flex items-center gap-2 text-slate-900">
          <span className="w-6 h-6 rounded-full bg-[#09090B] text-white flex items-center justify-center text-xs font-black shadow-xs">
            1
          </span>
          <span className="font-extrabold text-slate-900">Carrito</span>
        </div>

        <div className="w-12 sm:w-20 h-0.5 bg-slate-200" />

        <button
          type="button"
          onClick={() => navigateTo('checkout')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer group"
        >
          <span className="w-6 h-6 rounded-full bg-slate-100 border border-slate-300 text-slate-600 group-hover:border-slate-400 flex items-center justify-center text-xs">
            2
          </span>
          <span>Datos y entrega</span>
        </button>

        <div className="w-12 sm:w-20 h-0.5 bg-slate-200" />

        <button
          type="button"
          onClick={() => {
            addToast('Paso previo requerido', 'Primero completa tus datos de entrega y facturación antes de pasar al pago.', 'info');
            navigateTo('checkout');
          }}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer group"
        >
          <span className="w-6 h-6 rounded-full bg-slate-100 border border-slate-300 text-slate-400 group-hover:border-slate-400 flex items-center justify-center text-xs">
            3
          </span>
          <span>Pago</span>
        </button>
      </div>

      {/* Main Cart Content (Left: Items list, Right: Summary) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Column: Tu carrito */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-baseline gap-3">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Tu carrito
            </h1>
            <span className="text-sm font-semibold text-slate-500">
              {itemCount} {itemCount === 1 ? 'producto' : 'productos'}
            </span>
          </div>

          {/* Cart Item Cards List */}
          <div className="divide-y divide-slate-100 bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
            {cart.map((item) => {
              const lineTotal = item.product.price * item.quantity;
              const origLineTotal = item.product.originalPrice
                ? item.product.originalPrice * item.quantity
                : null;

              return (
                <div
                  key={item.product.id}
                  className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  {/* Left: Lavender Square Illustration + Info */}
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-20 h-20 rounded-2xl bg-zinc-100 flex items-center justify-center shrink-0 overflow-hidden">
                      <ProductVisual
                        type={item.product.visualType}
                        productId={item.product.id}
                        imageUrl={item.product.imagen_url || item.product.images?.[0]}
                        alt={item.product.name}
                        size="md"
                        className="!w-full !h-full !border-0 drop-shadow-sm"
                      />
                    </div>

                    <div className="space-y-1 min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                        {item.product.brand} · {item.product.category}
                      </p>
                      <h3
                        onClick={() => navigateTo('product-detail', { productId: item.product.id })}
                        className="text-xs sm:text-sm font-bold text-slate-900 hover:text-[#FF3B1E] transition-colors line-clamp-2 cursor-pointer leading-snug"
                      >
                        {item.product.name}
                      </h3>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-xs text-slate-400 hover:text-red-600 transition-colors flex items-center gap-1 cursor-pointer pt-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Quitar</span>
                      </button>
                    </div>
                  </div>

                  {/* Right: Quantity Stepper & Price */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                    {/* Stepper */}
                    <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="p-2 text-slate-600 hover:text-slate-900 cursor-pointer"
                        aria-label="Disminuir"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-bold text-slate-900 tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock}
                        className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        aria-label="Aumentar"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Price */}
                    <div className="text-right">
                      <p className="text-base font-black text-slate-900 tabular-nums">
                        S/ {lineTotal.toLocaleString()}
                      </p>
                      {origLineTotal && (
                        <p className="text-xs text-slate-400 line-through tabular-nums">
                          S/ {origLineTotal.toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Seguir comprando link */}
          <div>
            <button
              onClick={() => navigateTo('catalog')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#FF3B1E] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Seguir comprando</span>
            </button>
          </div>
        </div>

        {/* Right Column: Resumen del pedido (Matches Prototype Image 1) */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 space-y-6 shadow-xs">
          <h2 className="text-lg font-black text-slate-900">
            Resumen del pedido
          </h2>

          <div className="space-y-3 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <span>Subtotal · {itemCount} productos</span>
              <span className="font-bold text-slate-900 tabular-nums">
                S/ {cartSubtotal.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span>Descuento</span>
              <span className="font-bold text-slate-900 tabular-nums">
                {cartDiscount > 0 ? `- S/ ${cartDiscount.toLocaleString()}` : 'S/ 0'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span>Envío</span>
              <span className="font-medium text-slate-500 text-[11px]">
                Se calcula en el siguiente paso
              </span>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between">
              <span className="text-base font-black text-slate-900">Total</span>
              <span className="text-2xl font-black text-slate-900 tabular-nums">
                S/ {cartTotal.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Coupon Code Input & Chips (Image 1) */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <input
                type="text"
                placeholder="Código de cupón"
                value={inputCoupon}
                onChange={(e) => setInputCoupon(e.target.value)}
                className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#09090B] text-slate-800"
              />
              <button
                type="submit"
                className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-800 rounded-xl font-bold text-xs transition-colors cursor-pointer"
              >
                Aplicar
              </button>
            </form>

            {couponError && (
              <p className="text-[11px] text-red-600 font-medium">{couponError}</p>
            )}

            {/* Quick Coupons Chips */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleApplyQuickCoupon('TECH2026')}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-100 hover:bg-zinc-200 text-[#FF3B1E] border border-zinc-300 rounded-full text-[11px] font-bold cursor-pointer transition-colors"
              >
                <Tag className="w-3 h-3" />
                <span>TECH2026 10% off</span>
              </button>
              <button
                type="button"
                onClick={() => handleApplyQuickCoupon('GAMER15')}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-100 hover:bg-zinc-200 text-[#FF3B1E] border border-zinc-300 rounded-full text-[11px] font-bold cursor-pointer transition-colors"
              >
                <Tag className="w-3 h-3" />
                <span>GAMER15 15% off VIP</span>
              </button>
            </div>
          </div>

          {/* Big CTA: Finalizar compra > (Red/Orange #FF3B1E) */}
          <div className="space-y-2.5">
            <button
              onClick={() => navigateTo('checkout')}
              className="w-full bg-[#FF3B1E] hover:bg-[#E03016] text-white py-3.5 px-6 rounded-full font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.99] cursor-pointer"
            >
              <span>Finalizar compra</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleDownloadQuote}
              disabled={isDownloadingQuote}
              className="w-full bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 py-2.5 px-5 rounded-full font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <FileDown className="w-4 h-4 text-[#FF3B1E]" />
              <span>{isDownloadingQuote ? 'Generando PDF...' : 'Descargar Cotización (PDF)'}</span>
            </button>
          </div>

          {/* Trust Badge & Payment Chips (Matches Image 1) */}
          <div className="pt-2 text-center space-y-3">
            <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500 font-medium">
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              <span>Pago 100% seguro</span>
            </p>

            <div className="flex items-center justify-center gap-2 flex-wrap">
              <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-md text-[11px] font-bold border border-slate-200">
                Visa
              </span>
              <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-md text-[11px] font-bold border border-slate-200">
                Mastercard
              </span>
              <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-md text-[11px] font-bold border border-slate-200">
                Yape
              </span>
              <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-md text-[11px] font-bold border border-slate-200">
                Plin
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
