import React, { useState } from 'react';
import { Order, Product, AdminSection } from '@/shared/types';
import { sortAdminRecordsNewestFirst } from '@/shared/ui';
import {
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  Calendar,
  ArrowRight,
  Clock,
  Eye,
  CheckCircle2,
  Truck,
  RotateCcw
} from 'lucide-react';

interface AdminDashboardSectionProps {
  orders: Order[];
  products: Product[];
  customersCount?: number;
  onSelectOrder: (order: Order) => void;
  setActiveSection: (sec: AdminSection) => void;
  onUpdateStock?: (productId: string, newStock: number) => void;
}

export const AdminDashboardSection: React.FC<AdminDashboardSectionProps> = ({
  orders,
  products,
  customersCount = 0,
  onSelectOrder,
  setActiveSection
}) => {
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [hoveredDayPoint, setHoveredDayPoint] = useState<number | null>(null);

  // Real metrics calculated from PostgreSQL data
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter((o) => {
    const s = String(o.estado || o.status).toUpperCase();
    return s === 'PENDIENTE' || s === 'CONFIRMADO' || s === 'PREPARANDO' || s === 'LISTO_DESPACHO' || s === 'PROCESANDO' || s === 'ENVIADO';
  }).length;
  const activeProductsCount = products.filter((p) => p.estado !== 'INACTIVO').length;

  const getOrderStatusBadge = (status: Order['status']) => {
    const s = String(status).toUpperCase();
    switch (s) {
      case 'FINALIZADO':
      case 'ENTREGADO':
      case 'COMPLETADO':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            FINALIZADO
          </span>
        );
      case 'LISTO_DESPACHO':
      case 'ENVIADO':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-700 bg-sky-50 border border-sky-200/80 px-2 py-0.5 rounded-full">
            <Truck className="w-3 h-3 text-sky-600" />
            LISTO_DESPACHO
          </span>
        );
      case 'PREPARANDO':
      case 'PROCESANDO':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-purple-700 bg-purple-50 border border-purple-200/80 px-2 py-0.5 rounded-full">
            <Clock className="w-3 h-3 text-purple-600" />
            PREPARANDO
          </span>
        );
      case 'CONFIRMADO':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200/80 px-2 py-0.5 rounded-full">
            <CheckCircle2 className="w-3 h-3 text-blue-600" />
            CONFIRMADO
          </span>
        );
      case 'PENDIENTE':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full">
            <Clock className="w-3 h-3 text-amber-600" />
            PENDIENTE
          </span>
        );
      case 'CANCELADO':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200/80 px-2 py-0.5 rounded-full">
            <RotateCcw className="w-3 h-3 text-rose-600" />
            CANCELADO
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 bg-slate-100 border border-slate-200/80 px-2 py-0.5 rounded-full">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* ============================================================== */}
      {/* 1. HERO ENTERPRISE BANNER CARD (Official DataComp Brand Gradient) */}
      {/* ============================================================== */}
      <div className="bg-gradient-to-br from-[#09090B] via-[#141419] to-[#FF3B1E] text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-zinc-800 relative overflow-hidden">
        {/* Ambient subtle glow in top-right (Brand Cyan & Magenta) */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#D91B85]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-[#00D4FF]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            {/* Top Badges */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="bg-[#09090B]/80 text-[#FFA07A] text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md border border-[#FFA07A]/30">
                DISTRIBUIDOR AUTORIZADO
              </span>
              <span className="text-zinc-300 text-xs font-bold tracking-wide">
                VENTA DE COMPUTADORAS Y SERVICIO TÉCNICO
              </span>
            </div>

            {/* Enterprise Heading */}
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight leading-snug">
              DataComp del Perú
            </h2>

            {/* Subtitle */}
            <p className="text-xs sm:text-sm text-zinc-300/90 leading-relaxed font-medium">
              Panel central de administración para control de inventario de hardware, ensamblaje y gestión de pedidos.
            </p>
          </div>

          {/* Action Buttons on Right */}
          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => setActiveSection('products')}
              className="bg-gradient-to-r from-[#FF5500] to-[#FF3B1E] hover:from-[#FF6A1A] hover:to-[#E62E00] text-white font-bold text-xs sm:text-sm px-4 sm:px-5 py-3 rounded-2xl shadow-lg shadow-red-950/40 transition-all flex items-center gap-2 group cursor-pointer border border-orange-300/30"
            >
              <Package className="w-4 h-4 text-white" />
              <span>Gestionar Catálogo</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('orders')}
              className="bg-white/10 hover:bg-white/15 text-zinc-300 hover:text-white font-bold text-xs sm:text-sm px-4 sm:px-5 py-3 rounded-2xl transition-all flex items-center gap-2 border border-white/15 cursor-pointer backdrop-blur-xs"
            >
              <span>Ver Todos los Pedidos</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. KPI METRIC CARDS (Varied Colors: Green, Blue, Purple, Red)  */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* CARD 1: VENTAS TOTALES (Verde Esmeralda) */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs relative overflow-hidden flex flex-col justify-between hover:shadow-md hover:border-emerald-200 transition-all">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-black text-emerald-600 uppercase tracking-wider">
                VENTAS TOTALES
              </span>
              {/* Floating Icon Box (Emerald Gradient) */}
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25 shrink-0">
                <span className="font-black text-base">S/</span>
              </div>
            </div>

            <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight tabular-nums">
              S/ {totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          <div className="mt-4 pt-2">
            <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200/60 px-2.5 py-1 rounded-full text-[11px] font-bold">
              <Clock className="w-3 h-3 text-emerald-600" />
              <span>{orders.length} pedidos registrados</span>
            </span>
          </div>
        </div>

        {/* CARD 2: PEDIDOS ACTIVOS (Azul / Índigo) */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs relative overflow-hidden flex flex-col justify-between hover:shadow-md hover:border-blue-200 transition-all">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-black text-blue-600 uppercase tracking-wider">
                PEDIDOS ACTIVOS
              </span>
              {/* Floating Icon Box (Blue Gradient) */}
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/25 shrink-0">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
            </div>

            <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight tabular-nums">
              {pendingOrders}
            </div>
          </div>

          <div className="mt-4 pt-2">
            <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200/60 px-2.5 py-1 rounded-full text-[11px] font-bold">
              <TrendingUp className="w-3 h-3 text-blue-600" />
              <span>En despacho y almacén</span>
            </span>
          </div>
        </div>

        {/* CARD 3: CLIENTES (Púrpura / Violeta) */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs relative overflow-hidden flex flex-col justify-between hover:shadow-md hover:border-purple-200 transition-all">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-black text-purple-600 uppercase tracking-wider">
                CLIENTES
              </span>
              {/* Floating Icon Box (Purple Gradient) */}
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-purple-500 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-purple-500/25 shrink-0">
                <Users className="w-5 h-5 text-white" />
              </div>
            </div>

            <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight tabular-nums">
              {customersCount}
            </div>
          </div>

          <div className="mt-4 pt-2">
            <button
              type="button"
              onClick={() => setActiveSection('customers')}
              className="inline-flex items-center gap-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200/60 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors"
            >
              <span>Directorio activo</span>
              <span>&gt;</span>
            </button>
          </div>
        </div>

        {/* CARD 4: PRODUCTOS ACTIVOS (Rojo / Naranja DataComp) */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs relative overflow-hidden flex flex-col justify-between hover:shadow-md hover:border-red-200 transition-all">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-black text-[#FF3B1E] uppercase tracking-wider">
                PRODUCTOS ACTIVOS
              </span>
              {/* Floating Icon Box (Solar Fiery Red-Orange DC Gradient) */}
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FF5500] to-[#FF3B1E] text-white flex items-center justify-center shadow-lg shadow-red-500/25 shrink-0">
                <Package className="w-5 h-5 text-white" />
              </div>
            </div>

            <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight tabular-nums">
              {activeProductsCount}
            </div>
          </div>

          <div className="mt-4 pt-2">
            <button
              type="button"
              onClick={() => setActiveSection('products')}
              className="inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-[#FF3B1E] border border-red-200/60 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors"
            >
              <span>{activeProductsCount} registrados en catálogo</span>
              <span>&gt;</span>
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. CHARTS ROW (Visual Curves with Authentic Cyber Palette)     */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* CHART 1: Ventas por Mes (Comportamiento mensual de ingresos) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#FF3B1E]" />
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Ventas por Mes</h3>
                <p className="text-xs text-slate-400">Comportamiento mensual de ingresos (últimos 6 meses)</p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#FF3B1E]">Total S/</span>
          </div>

          {/* SVG Exponential Curve Chart (Brand Cyber Violet to Magenta) */}
          <div className="relative h-64 w-full pt-4">
            {/* Y-Axis Grid Lines */}
            <div className="absolute inset-x-0 inset-y-6 flex flex-col justify-between pointer-events-none text-xs text-slate-400">
              <div className="border-b border-slate-100 flex items-center justify-between">
                <span>100</span>
              </div>
              <div className="border-b border-slate-100 flex items-center justify-between">
                <span>75</span>
              </div>
              <div className="border-b border-slate-100 flex items-center justify-between">
                <span>50</span>
              </div>
              <div className="border-b border-slate-100 flex items-center justify-between">
                <span>25</span>
              </div>
              <div className="border-b border-slate-200 flex items-center justify-between">
                <span>0</span>
              </div>
            </div>

            {/* SVG Wave */}
            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 500 200"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="redGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FF3B1E" stopOpacity="0.45" />
                  <stop offset="60%" stopColor="#D91B85" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#09090B" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Area Shading */}
              <path
                d="M 30,190 L 100,190 L 180,189 L 260,188 L 340,182 L 420,150 L 480,45 L 480,190 Z"
                fill="url(#redGradient)"
              />

              {/* Curve Line */}
              <path
                d="M 30,190 C 120,190 220,188 320,180 C 380,175 420,140 480,45"
                fill="none"
                stroke="#FF3B1E"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Data points */}
              {[
                { x: 30, y: 190, label: 'May', val: 'S/ 0.00' },
                { x: 120, y: 190, label: 'Jun', val: 'S/ 0.00' },
                { x: 210, y: 189, label: 'Jul', val: 'S/ 0.00' },
                { x: 300, y: 185, label: 'Ago', val: 'S/ 0.00' },
                { x: 390, y: 165, label: 'Set', val: 'S/ 0.00' },
                { x: 480, y: 45, label: 'Oct', val: `S/ ${totalRevenue.toLocaleString()}` }
              ].map((pt, i) => (
                <g key={i}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredPoint === i ? 5 : 3.5}
                    className="fill-white stroke-[#FF3B1E] stroke-2 cursor-pointer transition-all"
                    onMouseEnter={() => setHoveredPoint(i)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />
                  {hoveredPoint === i && (
                    <text
                      x={pt.x}
                      y={pt.y - 10}
                      textAnchor="middle"
                      className="fill-slate-900 font-bold text-[10px] font-sans"
                    >
                      {pt.val}
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-2 font-medium">
            <span>May</span>
            <span>Jun</span>
            <span>Jul</span>
            <span>Ago</span>
            <span>Set</span>
            <span className="font-bold text-[#FF3B1E]">Oct</span>
          </div>
        </div>

        {/* CHART 2: Tendencia de Pedidos (Últimos 14 Días) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Tendencia de Actividad</h3>
                <p className="text-xs text-slate-400">Volumen de recaudación comercial de los últimos 14 días</p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-600">Diario S/</span>
          </div>

          {/* SVG Gaussian / Bell Curve Chart (Matching Reference Peak in Emerald) */}
          <div className="relative h-64 w-full pt-4">
            {/* Y-Axis Grid Lines */}
            <div className="absolute inset-x-0 inset-y-6 flex flex-col justify-between pointer-events-none text-xs text-slate-400">
              <div className="border-b border-slate-100 flex items-center justify-between">
                <span>100</span>
              </div>
              <div className="border-b border-slate-100 flex items-center justify-between">
                <span>75</span>
              </div>
              <div className="border-b border-slate-100 flex items-center justify-between">
                <span>50</span>
              </div>
              <div className="border-b border-slate-100 flex items-center justify-between">
                <span>25</span>
              </div>
              <div className="border-b border-slate-200 flex items-center justify-between">
                <span>0</span>
              </div>
            </div>

            {/* SVG Gaussian Wave */}
            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 500 200"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="emeraldGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Area Shading under Bell Peak */}
              <path
                d="M 30,190 L 320,190 C 370,190 400,160 430,45 C 460,160 480,190 490,190 Z"
                fill="url(#emeraldGradient)"
              />

              {/* Bell Curve Line */}
              <path
                d="M 30,190 L 320,190 C 370,190 400,160 430,45 C 460,160 480,190 490,190"
                fill="none"
                stroke="#10B981"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Peaked Node */}
              <circle
                cx={430}
                cy={45}
                r={hoveredDayPoint === 12 ? 6 : 4}
                className="fill-white stroke-emerald-600 stroke-2 cursor-pointer transition-all"
                onMouseEnter={() => setHoveredDayPoint(12)}
                onMouseLeave={() => setHoveredDayPoint(null)}
              />
              {hoveredDayPoint === 12 && (
                <text
                  x={430}
                  y={32}
                  textAnchor="middle"
                  className="fill-slate-900 font-bold text-[10px] font-sans"
                >
                  Pico de Ventas (Día 12)
                </text>
              )}
            </svg>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-2">
            <span>Día 1</span>
            <span>Día 4</span>
            <span>Día 7</span>
            <span>Día 10</span>
            <span className="font-bold text-emerald-600">Día 12</span>
            <span>Día 14</span>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. ÚLTIMOS PEDIDOS REGISTRADOS (Table matching reference style) */}
      {/* ============================================================== */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Pedidos Recientes & Despacho
            </h3>
            <p className="text-xs text-slate-400">
              Monitoreo de órdenes de compra recibidas en la tienda online
            </p>
          </div>

          <button
            onClick={() => setActiveSection('orders')}
            className="text-xs font-bold text-[#FF3B1E] hover:underline cursor-pointer"
          >
            Ver todos los pedidos →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold text-xs uppercase tracking-wider">
                <th className="pb-3 font-semibold">N° Pedido</th>
                <th className="pb-3 font-semibold">Cliente</th>
                <th className="pb-3 font-semibold">Fecha</th>
                <th className="pb-3 font-semibold">Medio de Pago</th>
                <th className="pb-3 font-semibold text-right">Total</th>
                <th className="pb-3 font-semibold text-center">Estado</th>
                <th className="pb-3 font-semibold text-center">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortAdminRecordsNewestFirst(orders).slice(0, 5).map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 font-bold text-slate-900 text-xs">
                    #{order.id}
                  </td>
                  <td className="py-3 text-xs">
                    <p className="font-bold text-slate-800">
                      {order.customer?.firstName || 'Cliente'} {order.customer?.lastName || ''}
                    </p>
                    <span className="text-xs text-slate-400">
                      {order.customer?.phone || '—'}
                    </span>
                  </td>
                  <td className="py-3 text-slate-500 text-xs">
                    {order.date || '—'}
                  </td>
                  <td className="py-3 text-xs">
                    <span className="capitalize px-2 py-0.5 rounded-md text-xs font-bold bg-slate-100 text-slate-700 uppercase">
                      {order.payment?.method === 'stripe' || order.payment?.method === 'card'
                        ? 'Tarjeta'
                        : order.payment?.method || 'Tarjeta'}
                    </span>
                  </td>
                  <td className="py-3 text-right font-bold text-slate-900 text-xs tabular-nums">
                    S/ {Number(order.total ?? 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 text-center">
                    {getOrderStatusBadge(order.status)}
                  </td>
                  <td className="py-3 text-center">
                    <button
                      type="button"
                      onClick={() => onSelectOrder(order)}
                      className="p-1.5 text-slate-400 hover:text-[#FF3B1E] hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="Ver detalle de la orden"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
