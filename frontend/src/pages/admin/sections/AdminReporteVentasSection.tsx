import React, { useMemo, useState } from 'react';
import { Order, Product, Category } from '@/shared/types';
import { operationsApi } from '@/entities/operations/api/operations.api';
import {
  TrendingUp,
  ShoppingBag,
  Receipt,
  PackageCheck,
  Download,
  BarChart3,
  PieChart,
  Award,
  Truck,
  Store
} from 'lucide-react';

interface AdminReporteVentasSectionProps {
  orders: Order[];
  rawOrders?: any[];
  products: Product[];
  categories: Category[];
}

const CHART_COLORS = [
  '#FF3B1E',
  '#2563EB',
  '#10B981',
  '#8B5CF6',
  '#F59E0B',
  '#06B6D4',
  '#EC4899',
  '#64748B'
];

const MONTH_NAMES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'];

function formatCurrency(val: number): string {
  return `S/ ${val.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export const AdminReporteVentasSection: React.FC<AdminReporteVentasSectionProps> = ({
  orders,
  rawOrders = [],
  products,
  categories
}) => {
  const [statusFilter, setStatusFilter] = useState<'valid' | 'all' | 'CONFIRMADO' | 'COMPLETADO' | 'PENDIENTE'>('valid');
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);

  const rawById = useMemo(() => {
    const map = new Map<string, any>();
    for (const r of rawOrders) {
      map.set(String(r.id), r);
    }
    return map;
  }, [rawOrders]);

  const productById = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products) {
      map.set(String(p.id), p);
    }
    return map;
  }, [products]);

  const productBySku = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products) {
      if (p.sku) map.set(p.sku.toUpperCase(), p);
    }
    return map;
  }, [products]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const st = String(o.estado || o.status || '').toUpperCase();
      if (statusFilter === 'all') return true;
      if (statusFilter === 'valid') return st !== 'CANCELADO';
      if (statusFilter === 'COMPLETADO') return st === 'COMPLETADO' || st === 'FINALIZADO';
      return st === statusFilter;
    });
  }, [orders, statusFilter]);

  // 1. KPIs principales
  const metrics = useMemo(() => {
    const totalRevenue = filteredOrders.reduce((acc, o) => acc + (Number(o.total) || 0), 0);
    const totalOrders = filteredOrders.length;
    const avgTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const totalUnits = filteredOrders.reduce(
      (acc, o) => acc + (o.items || []).reduce((s, it) => s + (Number(it.quantity) || 0), 0),
      0
    );
    const canceledCount = orders.filter((o) => String(o.estado || o.status).toUpperCase() === 'CANCELADO').length;
    const validRate = orders.length > 0 ? ((orders.length - canceledCount) / orders.length) * 100 : 0;

    return { totalRevenue, totalOrders, avgTicket, totalUnits, canceledCount, validRate };
  }, [filteredOrders, orders]);

  // 2. Ventas por Mes (últimos 6 meses reales en base a createdAt)
  const monthlySales = useMemo(() => {
    let maxDate = new Date();
    const parsedOrders = filteredOrders.map((o) => {
      const raw = rawById.get(String(o.id));
      const d = raw?.createdAt ? new Date(raw.createdAt) : new Date();
      if (!isNaN(d.getTime()) && d > maxDate) maxDate = d;
      return { order: o, date: isNaN(d.getTime()) ? new Date() : d };
    });

    const buckets: Array<{ key: string; label: string; revenue: number; count: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const ref = new Date(maxDate.getFullYear(), maxDate.getMonth() - i, 1);
      const key = `${ref.getFullYear()}-${String(ref.getMonth() + 1).padStart(2, '0')}`;
      const label = `${MONTH_NAMES[ref.getMonth()]} ${String(ref.getFullYear()).slice(-2)}`;
      buckets.push({ key, label, revenue: 0, count: 0 });
    }

    const bucketMap = new Map(buckets.map((b) => [b.key, b]));
    for (const entry of parsedOrders) {
      const key = `${entry.date.getFullYear()}-${String(entry.date.getMonth() + 1).padStart(2, '0')}`;
      const b = bucketMap.get(key);
      if (b) {
        b.revenue += Number(entry.order.total) || 0;
        b.count += 1;
      }
    }

    return buckets;
  }, [filteredOrders, rawById]);

  const maxMonthlyRevenue = Math.max(...monthlySales.map((m) => m.revenue), 1);

  // 3. Ventas por Categoría (cruzando items de pedido con catálogo real)
  const salesByCategory = useMemo(() => {
    const catStats = new Map<string, { name: string; revenue: number; units: number }>();

    for (const c of categories) {
      const cname = c.name || c.nombre || 'Otros';
      catStats.set(cname, { name: cname, revenue: 0, units: 0 });
    }

    for (const o of filteredOrders) {
      const raw = rawById.get(String(o.id));
      const details: any[] = Array.isArray(raw?.details) && raw.details.length > 0
        ? raw.details
        : (o.items || []).map((it) => ({
            productId: it.product.id,
            productSku: it.product.sku,
            quantity: it.quantity,
            total: it.product.price * it.quantity,
          }));

      for (const d of details) {
        const prod =
          productById.get(String(d.productId)) ||
          (d.productSku ? productBySku.get(String(d.productSku).toUpperCase()) : undefined);
        const catName = prod?.categoria_nombre || prod?.category || 'Sin categoría';
        const prev = catStats.get(catName) || { name: catName, revenue: 0, units: 0 };
        prev.revenue += parseFloat(d.total) || 0;
        prev.units += Number(d.quantity) || 0;
        catStats.set(catName, prev);
      }
    }

    const list = Array.from(catStats.values()).sort((a, b) => b.revenue - a.revenue);
    const totalCatRev = list.reduce((acc, c) => acc + c.revenue, 0) || 1;
    return list.map((item, idx) => ({
      ...item,
      share: (item.revenue / totalCatRev) * 100,
      color: CHART_COLORS[idx % CHART_COLORS.length],
    }));
  }, [filteredOrders, rawById, productById, productBySku, categories]);

  // 4. Top 10 Productos Más Vendidos
  const topProducts = useMemo(() => {
    const prodStats = new Map<
      string,
      { id: string; sku: string; name: string; category: string; units: number; revenue: number }
    >();

    for (const o of filteredOrders) {
      const raw = rawById.get(String(o.id));
      const details: any[] = Array.isArray(raw?.details) && raw.details.length > 0
        ? raw.details
        : (o.items || []).map((it) => ({
            productId: it.product.id,
            productSku: it.product.sku,
            productName: it.product.name,
            quantity: it.quantity,
            total: it.product.price * it.quantity,
          }));

      for (const d of details) {
        const pid = String(d.productId || d.productSku);
        const catalogProd =
          productById.get(String(d.productId)) ||
          (d.productSku ? productBySku.get(String(d.productSku).toUpperCase()) : undefined);
        const existing = prodStats.get(pid) || {
          id: pid,
          sku: d.productSku || catalogProd?.sku || '—',
          name: d.productName || catalogProd?.name || `Producto #${pid}`,
          category: catalogProd?.categoria_nombre || 'Catálogo',
          units: 0,
          revenue: 0,
        };
        existing.units += Number(d.quantity) || 0;
        existing.revenue += parseFloat(d.total) || 0;
        prodStats.set(pid, existing);
      }
    }

    return Array.from(prodStats.values())
      .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
      .slice(0, 10);
  }, [filteredOrders, rawById, productById, productBySku]);

  const maxTopUnits = Math.max(...topProducts.map((p) => p.units), 1);

  // 5. Distribución por Modalidad de Entrega y Estados
  const deliveryBreakdown = useMemo(() => {
    let shalomCount = 0;
    let shalomRev = 0;
    let pickupCount = 0;
    let pickupRev = 0;

    for (const o of filteredOrders) {
      const isPickup = o.shipping?.type === 'store-pickup' || o.shipping?.type === 'pickup';
      if (isPickup) {
        pickupCount += 1;
        pickupRev += Number(o.total) || 0;
      } else {
        shalomCount += 1;
        shalomRev += Number(o.total) || 0;
      }
    }
    return { shalomCount, shalomRev, pickupCount, pickupRev };
  }, [filteredOrders]);

  const statusBreakdown = useMemo(() => {
    const counts: Record<string, number> = {
      PENDIENTE: 0,
      CONFIRMADO: 0,
      COMPLETADO: 0,
      CANCELADO: 0,
    };
    for (const o of orders) {
      const st = String(o.estado || o.status || 'PENDIENTE').toUpperCase();
      if (st === 'FINALIZADO' || st === 'ENTREGADO' || st === 'COMPLETADO') counts.COMPLETADO += 1;
      else if (st === 'CANCELADO') counts.CANCELADO += 1;
      else if (st === 'CONFIRMADO') counts.CONFIRMADO += 1;
      else counts.PENDIENTE += 1;
    }
    return [
      { label: 'Completados', count: counts.COMPLETADO, color: 'bg-emerald-500', text: 'text-emerald-700', bg: 'bg-emerald-50' },
      { label: 'Confirmados', count: counts.CONFIRMADO, color: 'bg-blue-500', text: 'text-blue-700', bg: 'bg-blue-50' },
      { label: 'Pendientes', count: counts.PENDIENTE, color: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50' },
      { label: 'Cancelados', count: counts.CANCELADO, color: 'bg-rose-500', text: 'text-rose-700', bg: 'bg-rose-50' },
    ];
  }, [orders]);

  // Donut SVG geometry for Sales by Category
  const donutSegments = useMemo(() => {
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;
    return salesByCategory
      .filter((c) => c.revenue > 0)
      .map((c) => {
        const dash = (c.share / 100) * circumference;
        const seg = { ...c, dash, gap: circumference - dash, offset };
        offset += dash;
        return seg;
      });
  }, [salesByCategory]);

  const handleExportCSV = () => {
    const headers = 'Ranking,SKU,Producto,Categoria,UnidadesVendidas,Ingresos_PEN\n';
    const rows = topProducts
      .map((p, i) => `${i + 1},"${p.sku}","${p.name.replace(/"/g, '""')}","${p.category}",${p.units},${p.revenue.toFixed(2)}`)
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `datacomp_reporte_ventas_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5 font-sans w-full">
      {/* Compact Filter & Export Bar */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#FF3B1E] cursor-pointer"
        >
          <option value="valid">Pedidos válidos (sin cancelados)</option>
          <option value="all">Todos los pedidos</option>
          <option value="CONFIRMADO">Solo Confirmados</option>
          <option value="COMPLETADO">Solo Completados</option>
          <option value="PENDIENTE">Solo Pendientes</option>
        </select>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              operationsApi.downloadAdminCsv(
                '/admin/billing/export-sales-csv',
                `registro_ventas_datacomp_${new Date().toISOString().split('T')[0]}.csv`,
              )
            }
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Registro Ventas SUNAT (CSV)</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="bg-[#09090B] hover:bg-zinc-800 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar Top 10 CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black text-emerald-600 uppercase tracking-wider">
              Ingresos Totales
            </span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 tabular-nums">
            {formatCurrency(metrics.totalRevenue)}
          </p>
          <p className="text-xs text-slate-400 mt-1.5">
            En {metrics.totalOrders} pedidos analizados
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black text-blue-600 uppercase tracking-wider">
              Ticket Promedio
            </span>
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 tabular-nums">
            {formatCurrency(metrics.avgTicket)}
          </p>
          <p className="text-xs text-slate-400 mt-1.5">
            Valor promedio por orden de venta
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black text-[#FF3B1E] uppercase tracking-wider">
              Unidades Vendidas
            </span>
            <div className="w-10 h-10 rounded-2xl bg-red-50 text-[#FF3B1E] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 tabular-nums">
            {metrics.totalUnits.toLocaleString('es-PE')} un.
          </p>
          <p className="text-xs text-slate-400 mt-1.5">
            Artículos despachados y confirmados
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black text-purple-600 uppercase tracking-wider">
              Efectividad de Pedidos
            </span>
            <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <PackageCheck className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 tabular-nums">
            {metrics.validRate.toFixed(1)}%
          </p>
          <p className="text-xs text-slate-400 mt-1.5">
            {metrics.canceledCount} cancelados de {orders.length} totales
          </p>
        </div>
      </div>

      {/* Charts Row 1: Ventas por Mes + Ventas por Categoría */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Ventas por Mes */}
        <div className="xl:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-red-50 text-[#FF3B1E] flex items-center justify-center">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Ventas por Mes</h3>
                <p className="text-xs text-slate-400">Evolución de ingresos en los últimos 6 meses</p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#FF3B1E] bg-red-50 px-2.5 py-1 rounded-lg">
              PEN (S/)
            </span>
          </div>

          <div className="h-64 flex items-end justify-between gap-3 pt-8 pb-2 px-2 border-b border-slate-100">
            {monthlySales.map((m, idx) => {
              const heightPct = m.revenue > 0 ? Math.max(8, (m.revenue / maxMonthlyRevenue) * 100) : 3;
              const isHovered = hoveredMonthIdx === idx;
              return (
                <div
                  key={m.key}
                  onMouseEnter={() => setHoveredMonthIdx(idx)}
                  onMouseLeave={() => setHoveredMonthIdx(null)}
                  className="flex-1 flex flex-col items-center h-full justify-end group relative cursor-pointer"
                >
                  {/* Tooltip on hover or always for non-zero */}
                  {(isHovered || m.revenue > 0) && (
                    <div
                      className={`mb-2 px-2 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all ${
                        isHovered
                          ? 'bg-[#09090B] text-white shadow-md scale-105'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {formatCurrency(m.revenue)}
                      {isHovered && <span className="block text-[9px] text-zinc-300 text-center">{m.count} pedidos</span>}
                    </div>
                  )}

                  <div className="w-full max-w-[54px] flex-1 flex items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-xl transition-all duration-300 ${
                        m.revenue > 0
                          ? isHovered
                            ? 'bg-gradient-to-t from-[#09090B] to-[#FF3B1E] shadow-lg'
                            : 'bg-gradient-to-t from-[#FF3B1E] to-[#FF784E]'
                          : 'bg-slate-100'
                      }`}
                    />
                  </div>
                  <span className="mt-2.5 text-[11px] font-bold text-slate-600">{m.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Ventas por Categoría */}
        <div className="xl:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <PieChart className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Ventas por Categoría</h3>
                <p className="text-xs text-slate-400">Distribución de ingresos por línea</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center my-auto">
            {/* Donut SVG */}
            <div className="sm:col-span-5 flex items-center justify-center">
              <div className="relative w-36 h-36">
                <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                  <circle cx="70" cy="70" r="56" fill="none" stroke="#F1F5F9" strokeWidth="18" />
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.name}
                      cx="70"
                      cy="70"
                      r="56"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="18"
                      strokeDasharray={`${seg.dash} ${seg.gap}`}
                      strokeDashoffset={-seg.offset}
                      className="transition-all duration-300"
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Categorías</span>
                  <span className="text-lg font-black text-slate-900">
                    {salesByCategory.filter((c) => c.revenue > 0).length}
                  </span>
                </div>
              </div>
            </div>

            {/* Category Breakdown List */}
            <div className="sm:col-span-7 space-y-2.5">
              {salesByCategory.map((cat) => (
                <div key={cat.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-bold text-slate-700 truncate">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span className="font-extrabold text-slate-900 tabular-nums shrink-0 ml-2">
                      {formatCurrency(cat.revenue)}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(cat.revenue > 0 ? 3 : 0, cat.share)}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Top 10 Productos Más Vendidos + Modalidad & Estados */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Top 10 Productos Más Vendidos */}
        <div className="xl:col-span-8 bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Top 10 Productos Más Vendidos</h3>
                <p className="text-xs text-slate-400">Ranking por unidades vendidas e ingresos generados</p>
              </div>
            </div>
            <span className="text-xs font-bold text-slate-500">
              {topProducts.length} productos
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-bold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4 w-12 text-center">#</th>
                  <th className="py-3 px-3">Producto / SKU</th>
                  <th className="py-3 px-3">Categoría</th>
                  <th className="py-3 px-3 w-40">Participación</th>
                  <th className="py-3 px-3 text-center">Unidades</th>
                  <th className="py-3 px-4 text-right">Ingresos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No hay ventas registradas para el filtro seleccionado.
                    </td>
                  </tr>
                ) : (
                  topProducts.map((prod, idx) => (
                    <tr key={prod.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[11px] font-black ${
                            idx === 0
                              ? 'bg-amber-100 text-amber-800'
                              : idx === 1
                              ? 'bg-slate-200 text-slate-800'
                              : idx === 2
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {idx + 1}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-900 block truncate max-w-xs">
                          {prod.name}
                        </span>
                        <span className="text-[11px] text-slate-400 font-semibold">{prod.sku}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 font-semibold text-[11px]">
                          {prod.category}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#FF3B1E] to-[#FF784E] rounded-full"
                            style={{ width: `${Math.max(8, (prod.units / maxTopUnits) * 100)}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center font-extrabold text-slate-900 tabular-nums">
                        {prod.units} un.
                      </td>
                      <td className="py-3 px-4 text-right font-black text-slate-900 tabular-nums">
                        {formatCurrency(prod.revenue)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: Modalidad de Entrega + Estados de Pedido */}
        <div className="xl:col-span-4 space-y-5">
          {/* Modalidad de Entrega */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900">Modalidad de Entrega</h3>
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-red-50/60 border border-red-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FF3B1E] text-white flex items-center justify-center">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">Envío Shalom</p>
                    <p className="text-[11px] text-slate-500">{deliveryBreakdown.shalomCount} pedidos</p>
                  </div>
                </div>
                <span className="text-xs font-black text-slate-900 tabular-nums">
                  {formatCurrency(deliveryBreakdown.shalomRev)}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                    <Store className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">Retiro en Sede</p>
                    <p className="text-[11px] text-slate-500">{deliveryBreakdown.pickupCount} pedidos</p>
                  </div>
                </div>
                <span className="text-xs font-black text-slate-900 tabular-nums">
                  {formatCurrency(deliveryBreakdown.pickupRev)}
                </span>
              </div>
            </div>
          </div>

          {/* Desglose por Estado */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900">Estados de Pedidos</h3>
            <div className="space-y-3">
              {statusBreakdown.map((st) => {
                const pct = orders.length > 0 ? (st.count / orders.length) * 100 : 0;
                return (
                  <div key={st.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">{st.label}</span>
                      <span className={`font-black px-2 py-0.5 rounded-full text-[11px] ${st.bg} ${st.text}`}>
                        {st.count} ({pct.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${st.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
