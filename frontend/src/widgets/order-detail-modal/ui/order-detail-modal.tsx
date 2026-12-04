import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useShop } from '@/context/ShopContext';
import { ProductVisual } from '@/entities/product';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  CreditCard,
  Copy,
  Printer,
  RotateCcw,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  QrCode,
  FileText
} from 'lucide-react';

export const OrderDetailModal: React.FC = () => {
  const { selectedOrderForDetail, closeOrderDetail } = useAuth();
  const { addToCartAsync, setIsCartDrawerOpen, addToast } = useShop();

  const [copiedTracking, setCopiedTracking] = useState(false);

  if (!selectedOrderForDetail) return null;

  const order = selectedOrderForDetail;
  const orderItems = Array.isArray(order.items) ? order.items : [];

  const copyTracking = () => {
    if (order.trackingNumber) {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(order.trackingNumber).catch(() => {});
      }
      setCopiedTracking(true);
      addToast('Código Copiado', `Guía ${order.trackingNumber} copiada al portapapeles.`, 'info');
      setTimeout(() => setCopiedTracking(false), 2000);
    }
  };

  const handleRepeatOrder = async () => {
    if (orderItems.length === 0) {
      addToast('Sin productos', 'Este pedido no contiene artículos para repetir.', 'warning');
      return;
    }
    let addedCount = 0;
    for (const item of orderItems) {
      const ok = await addToCartAsync(item.product, item.quantity, item.selectedColor);
      if (ok) addedCount++;
    }
    if (addedCount > 0) {
      addToast(
        'Productos agregados al carrito',
        `Se añadieron ${addedCount} producto(s) del pedido #${order.id}.`,
        'success'
      );
      closeOrderDetail();
      setIsCartDrawerOpen(true);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Status mapping matching ecommerce_datacomp.sql
  const getStatusBadge = () => {
    const s = String(order.estado || order.status).toUpperCase();
    switch (s) {
      case 'FINALIZADO':
      case 'ENTREGADO':
      case 'COMPLETADO':
        return {
          label: 'Completado',
          bgColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          dotColor: 'bg-emerald-500'
        };
      case 'LISTO_DESPACHO':
      case 'ENVIADO':
        return {
          label: 'Listo para despacho',
          bgColor: 'bg-sky-50 text-sky-700 border-sky-200',
          dotColor: 'bg-sky-500 animate-pulse'
        };
      case 'PREPARANDO':
      case 'PROCESANDO':
        return {
          label: 'En preparación',
          bgColor: 'bg-purple-50 text-purple-700 border-purple-200',
          dotColor: 'bg-purple-500 animate-pulse'
        };
      case 'CONFIRMADO':
        return {
          label: 'CONFIRMADO',
          bgColor: 'bg-blue-50 text-blue-700 border-blue-200',
          dotColor: 'bg-blue-500'
        };
      case 'PENDIENTE':
        return {
          label: 'PENDIENTE',
          bgColor: 'bg-amber-50 text-amber-700 border-amber-200',
          dotColor: 'bg-amber-500'
        };
      case 'CANCELADO':
        return {
          label: 'CANCELADO',
          bgColor: 'bg-rose-50 text-rose-700 border-rose-200',
          dotColor: 'bg-rose-500'
        };
      default:
        return {
          label: s,
          bgColor: 'bg-slate-100 text-slate-700 border-slate-200',
          dotColor: 'bg-slate-500'
        };
    }
  };

  const statusBadge = getStatusBadge();

  const orderCurrentStatus = String(order.estado || order.status).toUpperCase();
  const shipCurrentStatus = String((order.shipping as any)?.status || orderCurrentStatus).toUpperCase();
  const isPickupOrder = order.shipping?.type === 'store-pickup';
  const isPreparandoOrBeyond =
    ['PREPARANDO', 'LISTO_DESPACHO', 'ENTREGADO_A_SHALOM', 'ENTREGADO', 'FINALIZADO', 'PROCESANDO', 'ENVIADO', 'COMPLETADO'].includes(shipCurrentStatus) ||
    orderCurrentStatus === 'COMPLETADO';
  const isDespachoOrBeyond = isPickupOrder
    ? ['LISTO_DESPACHO', 'ENTREGADO', 'FINALIZADO', 'COMPLETADO'].includes(shipCurrentStatus) || orderCurrentStatus === 'COMPLETADO'
    : ['ENTREGADO_A_SHALOM', 'ENTREGADO', 'FINALIZADO', 'ENVIADO', 'COMPLETADO'].includes(shipCurrentStatus) || orderCurrentStatus === 'COMPLETADO';
  const isFinalizado = ['ENTREGADO', 'FINALIZADO', 'COMPLETADO'].includes(shipCurrentStatus) || orderCurrentStatus === 'COMPLETADO';

  // Timeline steps diferenciados por modalidad (RETIRO vs ENVIO)
  const steps = isPickupOrder
    ? [
        { title: 'Pedido Realizado', desc: 'Validación en sistema', done: true },
        { title: 'Pago Verificado', desc: 'Transacción aprobada', done: orderCurrentStatus !== 'PENDIENTE' && orderCurrentStatus !== 'CANCELADO' },
        { title: 'En Preparación', desc: 'Alistando en almacén', done: isPreparandoOrBeyond },
        { title: 'Listo para Retiro', desc: order.shipping?.storePickupName || 'Sede DataComp', done: isDespachoOrBeyond },
        { title: 'Retirado en Sede', desc: 'Recepción conforme', done: isFinalizado },
      ]
    : [
        { title: 'Pedido Realizado', desc: 'Validación en sistema', done: true },
        { title: 'Pago Verificado', desc: 'Transacción aprobada', done: orderCurrentStatus !== 'PENDIENTE' && orderCurrentStatus !== 'CANCELADO' },
        { title: 'Almacén & Embalaje', desc: 'Inspección de hardware', done: isPreparandoOrBeyond },
        { title: 'Entregado a Shalom', desc: order.courier || 'Agencia Shalom', done: isDespachoOrBeyond },
        { title: 'Entregado al Cliente', desc: order.deliveryEstimated || 'Recepción conforme', done: isFinalizado },
      ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeOrderDetail}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
      />

      {/* Main Dialog */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 15 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 my-6 flex flex-col max-h-[90vh]"
      >
        {/* Header Bar */}
        <div className="bg-[#09090B] text-white p-5 sm:p-6 flex items-start justify-between gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-white/10 px-2.5 py-0.5 rounded-full text-zinc-300">
                Pedido Oficial DataComp
              </span>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 ${statusBadge.bgColor}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dotColor}`} />
                {statusBadge.label}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-3">
              <span>Orden #{order.id}</span>
            </h2>
            <p className="text-xs text-zinc-300/80 mt-0.5">
              Registrado el {order.date} · Comprobante {order.invoiceNumber || 'En emisión'}
            </p>
          </div>

          <button
            onClick={closeOrderDetail}
            className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors shrink-0"
            aria-label="Cerrar detalle"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* Tracking progress line */}
          <div className="bg-[#F4F4F5] border border-zinc-200 rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#09090B]" />
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Progreso y Seguimiento en Ruta
                </h4>
              </div>

              {(order.trackingNumber || (order.shipping as any)?.shalomCode) && (
                <div className="flex flex-wrap items-center gap-3 bg-white px-3 py-1.5 rounded-lg border border-zinc-300 text-xs">
                  {order.trackingNumber && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-400 text-[11px]">Número de orden:</span>
                      <span className="font-bold text-[#09090B]">{order.trackingNumber}</span>
                      <button
                        onClick={copyTracking}
                        className="p-1 text-slate-400 hover:text-[#09090B] transition-colors"
                        title="Copiar número de orden"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  {(order.shipping as any)?.shalomCode && (
                    <div className="flex items-center gap-1.5 border-l border-zinc-200 pl-3">
                      <span className="text-slate-400 text-[11px]">Código:</span>
                      <span className="font-bold text-[#FF3B1E]">{(order.shipping as any).shalomCode}</span>
                    </div>
                  )}
                  {copiedTracking && (
                    <span className="text-[10px] text-emerald-600 font-bold">¡Copiado!</span>
                  )}
                </div>
              )}
            </div>

            {/* Stepper items */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {steps.map((st, idx) => (
                <div key={idx} className="relative flex flex-col items-center text-center">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all mb-1.5 ${
                      st.done
                        ? 'bg-[#09090B] text-white shadow-xs'
                        : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    {st.done ? <CheckCircle2 className="w-4 h-4 text-emerald-300" /> : idx + 1}
                  </div>
                  <span
                    className={`text-[11px] font-bold leading-tight ${
                      st.done ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    {st.title}
                  </span>
                  <span className="text-[10px] text-slate-500 leading-tight mt-0.5">
                    {st.desc}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Items breakdown list */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Package className="w-4 h-4 text-slate-400" />
              <span>Artículos del Pedido ({order.items.length})</span>
            </h4>

            <div className="border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden bg-white">
              {orderItems.map((item, index) => (
                <div
                  key={index}
                  className="p-3.5 sm:p-4 flex items-center gap-3 sm:gap-4 hover:bg-slate-50/60 transition-colors"
                >
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-slate-50 border border-slate-100 p-1 shrink-0 flex items-center justify-center overflow-hidden">
                    <ProductVisual
                      type={item.product.visualType}
                      productId={item.product.id}
                      imageUrl={item.product.imagen_url || item.product.images?.[0]}
                      alt={item.product.name}
                      size="sm"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase text-[#FF3B1E] tracking-wide">
                        {item.product.brand}
                      </span>
                      <span className="text-[10px] text-slate-400">SKU: {item.product.sku}</span>
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                      {item.product.name}
                    </p>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>Cant: <strong>{item.quantity}</strong></span>
                      {item.selectedColor && (
                        <span>· Color: <strong className="text-slate-700">{item.selectedColor}</strong></span>
                      )}
                      <span>· Unitario: S/ {item.product.price.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs sm:text-sm font-extrabold text-[#09090B] tabular-nums">
                      S/ {(item.product.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery & Payment cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Delivery address */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs space-y-2">
              <div className="flex items-center gap-1.5 text-slate-900 font-bold pb-1.5 border-b border-slate-200">
                <MapPin className="w-4 h-4 text-[#09090B]" />
                <span>Destino de Envío</span>
              </div>
              <p className="text-slate-700">
                <strong>Destinatario:</strong> {order.customer.firstName} {order.customer.lastName}
              </p>
              <p className="text-slate-700">
                <strong>Documento:</strong> {order.customer.documentType} {order.customer.documentNumber}
              </p>
              <p className="text-slate-700">
                <strong>Dirección:</strong> {order.shipping.address}
              </p>
              <p className="text-slate-700">
                <strong>Ubicación:</strong> {order.shipping.district}, {order.shipping.province}, {order.shipping.department}
              </p>
              {order.shipping.reference && (
                <p className="text-slate-500 italic">
                  <strong>Ref:</strong> {order.shipping.reference}
                </p>
              )}
            </div>

            {/* Financial & Payment Summary */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs space-y-2">
              <div className="flex items-center gap-1.5 text-slate-900 font-bold pb-1.5 border-b border-slate-200">
                <CreditCard className="w-4 h-4 text-[#09090B]" />
                <span>Liquidación & Comprobante</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Método de pago:</span>
                <span className="font-bold text-slate-900">
                  {order.payment.method === 'stripe' || order.payment.method === 'card'
                    ? 'Tarjeta de débito o crédito'
                    : order.payment.method}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span className="tabular-nums">S/ {order.subtotal.toLocaleString()}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Descuento {order.couponCode ? `- ${order.couponCode}` : ''}:</span>
                  <span className="tabular-nums">- S/ {order.discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Costo de Despacho:</span>
                <span className="tabular-nums">
                  {order.shippingCost === 0 ? 'Gratuito' : `S/ ${order.shippingCost}`}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-sm font-black text-slate-950">
                <span>Total Cancelado:</span>
                <span className="text-[#09090B] text-base tabular-nums">
                  S/ {order.total.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Comprobante Electronico preview (Simulated Sunat PDF / Boleta) */}
          <div className="p-4 bg-zinc-100/60 border border-zinc-300/80 rounded-2xl flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#09090B] text-white flex items-center justify-center">
                <FileText className="w-5 h-5 text-zinc-300" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Comprobante Electrónico Validador SUNAT
                </p>
                <p className="text-[11px] text-slate-500">
                  Serie {order.invoiceNumber || 'En emisión'} · Hash digital verificado
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Imprimir / PDF</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0 flex-wrap">
          <button
            onClick={handleRepeatOrder}
            className="bg-white hover:bg-zinc-100 text-[#09090B] border border-zinc-300/90 font-bold text-xs px-4 py-2.5 rounded-xl transition-colors flex items-center gap-2 shadow-xs"
          >
            <RotateCcw className="w-4 h-4 text-[#FF3B1E]" />
            <span>Repetir este Pedido</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={closeOrderDetail}
              className="bg-[#09090B] hover:bg-[#2B1055] text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-xs transition-all"
            >
              Cerrar Detalle
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
