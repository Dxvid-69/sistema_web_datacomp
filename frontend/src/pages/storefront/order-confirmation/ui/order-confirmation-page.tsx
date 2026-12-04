import React from 'react';
import { useShop } from '@/context/ShopContext';
import {
  CheckCircle2,
  Package,
  Truck,
  MapPin,
  CreditCard,
  Printer,
  ChevronRight,
  ShieldCheck,
  Building2,
  Phone,
  User,
  Clock,
  Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';

const CELEBRATION_PARTICLES = Array.from({ length: 28 }, (_, i) => {
  const angle = (i / 28) * Math.PI * 2 + (i % 3) * 0.12;
  const distance = 90 + (i % 4) * 38;
  const colors = ['#FF2D1A', '#10B981', '#F59E0B', '#38BDF8', '#FFFFFF', '#FF3B1E'];
  return {
    id: i,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance - 12,
    rotate: (i % 2 === 0 ? 1 : -1) * (120 + (i % 5) * 45),
    scale: 0.7 + (i % 3) * 0.35,
    color: colors[i % colors.length],
    isCircle: i % 3 === 0,
    delay: (i % 4) * 0.03,
  };
});

const PaymentCelebrationBurst: React.FC = () => (
  <div className="pointer-events-none absolute inset-0 flex items-start justify-center pt-12 overflow-hidden">
    {/* Onda expansiva principal */}
    <motion.div
      initial={{ scale: 0.4, opacity: 0.9 }}
      animate={{ scale: 3.2, opacity: 0 }}
      transition={{ duration: 0.95, ease: 'easeOut' }}
      className="absolute w-16 h-16 rounded-full border-2 border-emerald-400/80"
    />
    <motion.div
      initial={{ scale: 0.4, opacity: 0.75 }}
      animate={{ scale: 2.5, opacity: 0 }}
      transition={{ duration: 0.8, delay: 0.08, ease: 'easeOut' }}
      className="absolute w-16 h-16 rounded-full border-2 border-[#FF3B1E]/70"
    />
    {/* Partículas de explosión */}
    <div className="relative w-16 h-16 flex items-center justify-center">
      {CELEBRATION_PARTICLES.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
          animate={{
            x: p.x,
            y: p.y,
            scale: [0, p.scale, 0.3],
            opacity: [1, 1, 0],
            rotate: p.rotate,
          }}
          transition={{ duration: 1.05, delay: p.delay, ease: [0.16, 1, 0.3, 1] }}
          style={{ backgroundColor: p.color }}
          className={`absolute ${p.isCircle ? 'w-2.5 h-2.5 rounded-full' : 'w-2.5 h-1.5 rounded-xs'}`}
        />
      ))}
    </div>
  </div>
);

export const OrderConfirmationView: React.FC = () => {
  const { completedOrder, navigateTo } = useShop();

  if (!completedOrder) {
    return (
      <div className="py-20 max-w-2xl mx-auto px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black text-slate-900">No hay una orden reciente en pantalla</h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Puedes consultar el historial y estado actualizado de todas tus compras desde tu cuenta.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => navigateTo('account')}
            className="bg-[#09090B] hover:bg-[#18181B] text-white font-bold text-xs px-6 py-3 rounded-full cursor-pointer"
          >
            Ver Mis Pedidos
          </button>
          <button
            onClick={() => navigateTo('catalog')}
            className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-xs px-6 py-3 rounded-full cursor-pointer"
          >
            Ir al Catálogo
          </button>
        </div>
      </div>
    );
  }

  const order = completedOrder;

  const handlePrint = () => {
    window.print();
  };

  const isStorePickup = order.shipping.type === 'store-pickup';

  return (
    <div className="py-10 max-w-4xl mx-auto px-4 sm:px-6 space-y-8 font-sans">
      {/* Success Top Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="bg-[#09090B] text-white rounded-3xl p-8 sm:p-10 text-center relative overflow-hidden shadow-xl border border-zinc-800"
      >
        <PaymentCelebrationBurst />
        <motion.div
          initial={{ scale: 0.2, rotate: -25 }}
          animate={{ scale: [0.2, 1.18, 1], rotate: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/20"
        >
          <CheckCircle2 className="w-8 h-8" />
        </motion.div>

        <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-300 bg-white/10 px-3 py-1 rounded-full">
          Transacción Exitosa · DataComp
        </span>

        <h1 className="text-2xl sm:text-3xl font-black mt-3 mb-2 tracking-tight">
          ¡Orden confirmada, {order.customer.firstName}!
        </h1>

        {isStorePickup ? (
          <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
            Tu pedido está listo para ser retirado en la sede seleccionada de <strong>DataComp</strong>. El comprobante de pago ha sido enviado a tu correo <strong className="text-zinc-200">{order.customer.email}</strong>.
          </p>
        ) : (
          <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
            Hemos registrado tu compra exitosamente. En el transcurso del día prepararemos tu pedido y te enviaremos los datos del envío a tu correo y celular.
          </p>
        )}

        <div className="mt-6 inline-flex items-center gap-3 bg-white/10 border border-white/15 px-4 py-2 rounded-xl text-xs backdrop-blur-xs">
          <span className="text-slate-300">Número de Pedido:</span>
          <span className="font-bold text-sm text-white">#{order.id}</span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-300">{order.date}</span>
        </div>
      </motion.div>

      {/* Main Delivery & Order Summary Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#09090B] text-white flex items-center justify-center shrink-0">
              {isStorePickup ? (
                <Building2 className="w-6 h-6" />
              ) : (
                <Truck className="w-6 h-6" />
              )}
            </div>
            <div>
              <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded ${
                isStorePickup
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-red-50 text-[#FF3B1E]'
              }`}>
                {isStorePickup ? 'Recojo en Tienda' : 'Envío Shalom'}
              </span>
              <h2 className="text-base sm:text-lg font-black text-slate-900 mt-0.5">
                {isStorePickup
                  ? `Sede de Entrega: ${order.shipping.storePickupName || 'Sede Miraflores'}`
                  : 'Despacho Programado'}
              </h2>
            </div>
          </div>

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Constancia</span>
          </button>
        </div>

        {/* Notice for Shalom Shipping: En el transcurso del día se te enviará los datos del envío */}
        {!isStorePickup && (
          <div className="bg-amber-50 border border-amber-200/90 rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-xs text-amber-900">
            <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-black text-amber-950 text-xs sm:text-sm">
                Información del Despacho
              </p>
              <p className="text-amber-900 text-xs leading-relaxed">
                En el transcurso del día prepararemos tu pedido y te enviaremos los datos del envío y el seguimiento correspondiente a tu correo electrónico y por mensaje de texto.
              </p>
            </div>
          </div>
        )}

        {/* Destination & Recipient Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          {/* Persona que recibe */}
          <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[#09090B] font-black uppercase text-[11px]">
              <User className="w-4 h-4" />
              <span>
                {isStorePickup
                  ? 'Persona Autorizada'
                  : 'Persona que Recibe'}
              </span>
            </div>
            <p className="text-slate-900 font-bold text-sm">
              {order.shipping.consigneeName || `${order.customer.firstName} ${order.customer.lastName}`}
            </p>
            <p className="text-slate-600">
              <strong>{order.customer.documentType}:</strong> {order.shipping.consigneeDni || order.customer.documentNumber}
            </p>
            <p className="text-slate-600">
              <strong>Teléfono Celular:</strong> {order.shipping.consigneePhone || order.customer.phone}
            </p>
            <div className="p-2.5 bg-zinc-100 rounded-xl text-[11px] text-zinc-800 font-medium">
              {isStorePickup ? (
                <>🏬 <strong>Importante:</strong> Presentar documento de identidad DNI o carnet de extranjería y el número de pedido #{order.id} al acercarse a caja.</>
              ) : (
                <>📲 <strong>Notificación:</strong> Los detalles de la entrega se confirmarán a este número de contacto en el transcurso del día.</>
              )}
            </div>
          </div>

          {/* Sede / Agencia de Destino */}
          <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[#09090B] font-black uppercase text-[11px]">
              <MapPin className="w-4 h-4" />
              <span>{isStorePickup ? 'Sede DataComp' : 'Agencia de Destino'}</span>
            </div>
            <p className="text-slate-900 font-bold text-sm">
              {isStorePickup
                ? order.shipping.storePickupName || 'DataComp Central Miraflores'
                : (order.shipping.shalomAgency || `Agencia Shalom - ${order.shipping.district || order.shipping.department}`)}
            </p>
            <p className="text-slate-600">
              <strong>Dirección:</strong> {order.shipping.address}
            </p>
            <p className="text-slate-600">
              <strong>Atención:</strong> {isStorePickup ? 'Lunes a Sábado de 9:00 AM a 8:00 PM' : 'Lunes a Sábado en horario regular de agencia'}
            </p>
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] text-emerald-800 font-medium">
              🛡️ {isStorePickup
                ? 'Stock reservado por 5 días hábiles.'
                : 'Paquete asegurado por DataComp.'}
            </div>
          </div>
        </div>

        {/* Resumen de Productos si existen en la orden */}
        {order.items && order.items.length > 0 && (
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <Package className="w-4 h-4 text-slate-400" />
              <span>Artículos del Pedido</span>
            </h4>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white text-xs">
              {order.items.map((item, idx) => (
                <div key={idx} className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 truncate">{item.product.name}</p>
                    <p className="text-[11px] text-slate-500">
                      Cantidad: {item.quantity} · Precio unitario: S/ {item.product.price.toLocaleString()}
                    </p>
                  </div>
                  <span className="font-bold text-slate-900 shrink-0 tabular-nums text-sm">
                    S/ {(item.product.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Payment & Total - Completely Clean and Protected (No sensitive tokens) */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-600">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span>Método de Pago:</span>
              <strong className="text-slate-900 font-bold">
                {order.payment.method === 'stripe' || order.payment.method === 'card'
                  ? 'Tarjeta de débito o crédito'
                  : order.payment.method === 'yape'
                    ? 'Yape'
                    : order.payment.method === 'plin'
                      ? 'Plin'
                      : 'Transferencia bancaria'}
              </strong>
              <span className="text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 text-[11px]">
                Pago Aprobado
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Comprobante de Venta: <strong className="text-slate-800">{order.invoiceNumber || 'En emisión'}</strong>
            </p>
          </div>

          <div className="text-right self-stretch sm:self-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
            <span className="text-xs text-slate-500 block">Total Pagado</span>
            <span className="text-2xl font-black text-slate-900 tabular-nums">
              S/ {order.total.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-center gap-4 pt-2">
        <button
          onClick={() => navigateTo('catalog')}
          className="bg-[#09090B] hover:bg-[#18181B] text-white px-8 py-3 rounded-full font-bold text-xs sm:text-sm transition-all shadow-md active:scale-95 cursor-pointer inline-flex items-center gap-2"
        >
          <span>Seguir comprando</span>
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          onClick={() => navigateTo('account')}
          className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-6 py-3 rounded-full font-bold text-xs sm:text-sm transition-all cursor-pointer"
        >
          Ver en Mis Pedidos
        </button>
      </div>
    </div>
  );
};
