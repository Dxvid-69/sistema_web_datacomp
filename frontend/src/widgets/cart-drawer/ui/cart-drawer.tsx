import React, { useState } from 'react';
import { useShop } from '@/context/ShopContext';
import { useAuth } from '@/context/AuthContext';
import { ProductVisual } from '@/entities/product';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingBag,
  Tag,
  Truck,
  ShieldCheck,
  Check
} from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const {
    cart,
    removeFromCart,
    updateQuantity,
    cartSubtotal,
    cartDiscount,
    cartShipping,
    cartTotal,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    navigateTo,
    applyCoupon,
    removeCoupon,
    couponCode
  } = useShop();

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

  const freeShippingThreshold = 199;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);
  const freeShippingProgress = Math.min(100, (cartSubtotal / freeShippingThreshold) * 100);

  if (!isAuthenticated) return null;

  return (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          {/* Backdrop with Fade */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setIsCartDrawerOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          />

          {/* Drawer Container with Smooth Slide */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10"
          >
            {/* Drawer Header */}
            <div className="p-4 border-b border-slate-200/80 flex items-center justify-between bg-white">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FF3B1E] text-white flex items-center justify-center shadow-xs">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 tracking-tight">
                    Bolsa de Compras
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {cart.length} {cart.length === 1 ? 'artículo' : 'artículos'} seleccionados
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCartDrawerOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
                aria-label="Cerrar carrito"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Shipping Progress Indicator */}
            <div className="bg-zinc-50 p-3.5 border-b border-zinc-200/80">
              {remainingForFreeShipping > 0 ? (
                <div>
                  <p className="text-xs text-[#FF3B1E] font-semibold mb-1.5 flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#FF3B1E]" />
                    <span>
                      Faltan <strong>S/ {remainingForFreeShipping.toLocaleString()}</strong> para <strong>Envío Gratis</strong>
                    </span>
                  </p>
                  <div className="w-full bg-slate-200/80 rounded-full h-1.5 overflow-hidden">
                    <motion.div
                      className="bg-[#FF3B1E] h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${freeShippingProgress}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Tu pedido califica para <strong>Envío Gratuito</strong> a nivel nacional</span>
                </div>
              )}
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.length === 0 ? (
                <div className="text-center py-20 px-4 flex flex-col items-center">
                  <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 mb-3">
                    <ShoppingBag className="w-8 h-8 text-slate-300" />
                  </div>
                  <h4 className="text-base font-bold text-slate-800">Tu bolsa está vacía</h4>
                  <p className="text-xs text-slate-500 mt-1 mb-6 max-w-xs leading-relaxed">
                    Explora nuestro catálogo de computadoras, componentes y laptops con garantía oficial.
                  </p>
                  <button
                    onClick={() => {
                      setIsCartDrawerOpen(false);
                      navigateTo('catalog');
                    }}
                    className="bg-[#FF3B1E] hover:bg-[#DC2626] text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Ver Catálogo
                  </button>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {cart.map((item) => (
                    <motion.div
                      key={item.product.id}
                      layout
                      initial={{ opacity: 0, y: 12, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 20, scale: 0.9, transition: { duration: 0.2 } }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="flex items-start gap-3 p-3 bg-white rounded-xl border border-slate-200/90 shadow-2xs relative group hover:border-red-300 transition-colors"
                    >
                      {/* Visual Thumbnail */}
                      <div className="w-18 h-18 bg-[#F8F9FA] rounded-lg p-1 shrink-0 flex items-center justify-center border border-slate-100 overflow-hidden">
                        <ProductVisual
                          type={item.product.visualType}
                          productId={item.product.id}
                          imageUrl={item.product.imagen_url || item.product.images?.[0]}
                          alt={item.product.name}
                          size="sm"
                          className="!w-full !h-full !bg-transparent !border-0"
                        />
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0 pr-6">
                        <span className="text-[10px] font-bold text-[#FF3B1E] uppercase tracking-wider">
                          {item.product.brand}
                        </span>
                        <h4 className="text-xs font-semibold text-slate-900 line-clamp-2 leading-snug">
                          {item.product.name}
                        </h4>

                        <div className="flex items-center justify-between mt-2.5">
                          {/* Stepper */}
                          <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50/80">
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                              className="p-1 text-slate-500 hover:text-slate-900 transition-colors"
                              aria-label="Disminuir"
                            >
                              <Minus className="w-3 h-3" />
                            </motion.button>
                            <span className="px-2.5 text-xs font-bold text-slate-800 tabular-nums">
                              {item.quantity}
                            </span>
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                              disabled={item.quantity >= item.product.stock}
                              className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 transition-colors"
                              aria-label="Aumentar"
                            >
                              <Plus className="w-3 h-3" />
                            </motion.button>
                          </div>

                          <div className="text-right">
                            <span className="text-xs font-extrabold text-slate-950 tabular-nums">
                              S/ {(item.product.price * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Delete button */}
                      <motion.button
                        whileTap={{ scale: 0.85 }}
                        onClick={() => removeFromCart(item.product.id)}
                        className="absolute top-2.5 right-2.5 text-slate-300 hover:text-[#FF3B1E] transition-colors p-1"
                        aria-label="Eliminar producto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </motion.button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Coupon Code Section */}
            {cart.length > 0 && (
              <div className="px-4 py-3 bg-[#F4F4F5] border-t border-slate-200">
                {couponCode ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 p-2 rounded-xl text-xs">
                    <span className="text-emerald-800 font-bold flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-emerald-600" />
                      Cupón <strong>{couponCode}</strong> aplicado
                    </span>
                    <button
                      onClick={removeCoupon}
                      className="text-red-600 font-semibold hover:underline"
                    >
                      Quitar
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={inputCoupon}
                      onChange={(e) => {
                        setInputCoupon(e.target.value);
                        setCouponError('');
                      }}
                      placeholder="Cupón ej. TECH2026"
                      className="flex-1 text-xs px-3 py-1.5 rounded-xl border border-slate-300 bg-white outline-none focus:border-[#FF3B1E] uppercase"
                    />
                    <button
                      type="submit"
                      className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-3.5 py-1.5 rounded-xl transition-colors"
                    >
                      Aplicar
                    </button>
                  </form>
                )}
                {couponError && (
                  <p className="text-[11px] text-red-600 mt-1">{couponError}</p>
                )}
              </div>
            )}

            {/* Drawer Footer */}
            {cart.length > 0 && (
              <div className="p-4 border-t border-slate-200 bg-white space-y-3">
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span>Subtotal:</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      S/ {cartSubtotal.toLocaleString()}
                    </span>
                  </div>
                  {cartDiscount > 0 && (
                    <div className="flex items-center justify-between text-emerald-700 font-medium">
                      <span>Descuento aplicado:</span>
                      <span className="tabular-nums">- S/ {cartDiscount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span>Despacho:</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {cartShipping === 0 ? (
                        <span className="text-emerald-700 font-bold uppercase text-[11px]">Gratis</span>
                      ) : (
                        `S/ ${cartShipping}`
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-sm font-black text-slate-950">
                    <span>Total a Pagar:</span>
                    <span className="text-slate-900 text-base tabular-nums">
                      S/ {cartTotal.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2 pt-1">
                  <button
                    onClick={() => {
                      setIsCartDrawerOpen(false);
                      navigateTo('checkout');
                    }}
                    className="w-full bg-[#09090B] hover:bg-[#FF3B1E] active:scale-[0.99] text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider shadow-md shadow-zinc-950/20 flex items-center justify-center gap-2 transition-all"
                  >
                    <span>Proceder al Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      setIsCartDrawerOpen(false);
                      navigateTo('catalog');
                    }}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl font-semibold text-xs transition-colors"
                  >
                    Continuar Explorando
                  </button>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#FF3B1E]" />
                  <span>Distribuidor oficial con garantía y soporte DataComp</span>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
