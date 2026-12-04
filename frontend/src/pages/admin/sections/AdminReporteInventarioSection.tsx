import React, { useMemo, useState } from 'react';
import { Inventario, Product, Category, MovimientoInventario } from '@/shared/types';
import { AdminPagination, useAdminPagination } from '@/shared/ui';
import {
  Warehouse,
  AlertTriangle,
  DollarSign,
  TrendingUp,
  Download,
  BarChart3,
  Layers,
  Search,
  ArrowRight,
  PackageX
} from 'lucide-react';

interface AdminReporteInventarioSectionProps {
  inventories: Inventario[];
  products: Product[];
  categories: Category[];
  movements: MovimientoInventario[];
  onNavigateToInventario?: () => void;
}

const CHART_COLORS = ['#FF3B1E', '#2563EB', '#10B981', '#8B5CF6', '#F59E0B', '#06B6D4'];

function formatCurrency(val: number): string {
  return `S/ ${val.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export const AdminReporteInventarioSection: React.FC<AdminReporteInventarioSectionProps> = ({
  inventories,
  products,
  categories,
  movements,
  onNavigateToInventario
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [alertSearch, setAlertSearch] = useState('');
  const [alertFilter, setAlertFilter] = useState<'all' | 'out' | 'low'>('all');

  const productById = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products) {
      map.set(String(p.id), p);
    }
    return map;
  }, [products]);

  // Unificar inventario + datos de producto (costo, precio venta, categoría, marca)
  const enrichedRows = useMemo(() => {
    return inventories.map((inv) => {
      const prod = productById.get(String(inv.producto_id));
      const catName = prod?.categoria_nombre || prod?.category || 'Sin categoría';
      const brandName = prod?.brand || 'Otros';
      const purchasePrice = Number(prod?.precio_compra ?? prod?.costo ?? 0);
      const salePrice = Number(prod?.precio_venta ?? prod?.price ?? 0);
      const available = Math.max(0, inv.stock_actual - inv.stock_reservado);
      const costValue = inv.stock_actual * purchasePrice;
      const retailValue = inv.stock_actual * salePrice;
      const status: 'AGOTADO' | 'STOCK_BAJO' | 'NORMAL' =
        inv.stock_actual === 0
          ? 'AGOTADO'
          : inv.stock_actual <= inv.stock_minimo
          ? 'STOCK_BAJO'
          : 'NORMAL';

      return {
        ...inv,
        categoria: catName,
        marca: brandName,
        purchasePrice,
        salePrice,
        available,
        costValue,
        retailValue,
        status,
      };
    });
  }, [inventories, productById]);

  const scopedRows = useMemo(() => {
    if (selectedCategory === 'all') return enrichedRows;
    return enrichedRows.filter((r) => r.categoria === selectedCategory);
  }, [enrichedRows, selectedCategory]);

  // 1. KPIs globales
  const kpis = useMemo(() => {
    const totalUnits = scopedRows.reduce((s, r) => s + r.stock_actual, 0);
    const totalReserved = scopedRows.reduce((s, r) => s + r.stock_reservado, 0);
    const totalAvailable = scopedRows.reduce((s, r) => s + r.available, 0);
    const totalCostValue = scopedRows.reduce((s, r) => s + r.costValue, 0);
    const totalRetailValue = scopedRows.reduce((s, r) => s + r.retailValue, 0);
    const potentialMargin = Math.max(0, totalRetailValue - totalCostValue);
    const outCount = scopedRows.filter((r) => r.status === 'AGOTADO').length;
    const lowCount = scopedRows.filter((r) => r.status === 'STOCK_BAJO').length;
    const normalCount = scopedRows.filter((r) => r.status === 'NORMAL').length;

    return {
      totalUnits,
      totalReserved,
      totalAvailable,
      totalCostValue,
      totalRetailValue,
      potentialMargin,
      outCount,
      lowCount,
      normalCount,
      alertTotal: outCount + lowCount,
    };
  }, [scopedRows]);

  // 2. Unidades y Valorización por Categoría
  const categoryStats = useMemo(() => {
    const map = new Map<
      string,
      { name: string; units: number; available: number; reserved: number; costValue: number; retailValue: number; skus: number }
    >();

    for (const c of categories) {
      const name = c.name || c.nombre || 'Otros';
      map.set(name, { name, units: 0, available: 0, reserved: 0, costValue: 0, retailValue: 0, skus: 0 });
    }

    for (const r of enrichedRows) {
      const cur = map.get(r.categoria) || {
        name: r.categoria,
        units: 0,
        available: 0,
        reserved: 0,
        costValue: 0,
        retailValue: 0,
        skus: 0,
      };
      cur.units += r.stock_actual;
      cur.available += r.available;
      cur.reserved += r.stock_reservado;
      cur.costValue += r.costValue;
      cur.retailValue += r.retailValue;
      cur.skus += 1;
      map.set(r.categoria, cur);
    }

    return Array.from(map.values())
      .sort((a, b) => b.retailValue - a.retailValue)
      .map((item, idx) => ({ ...item, color: CHART_COLORS[idx % CHART_COLORS.length] }));
  }, [enrichedRows, categories]);

  const maxCatUnits = Math.max(...categoryStats.map((c) => c.units), 1);
  const maxCatValue = Math.max(...categoryStats.map((c) => Math.max(c.retailValue, c.costValue)), 1);

  // 3. Top Marcas por Valorización de Stock
  const topBrandsValuation = useMemo(() => {
    const map = new Map<string, { brand: string; units: number; retailValue: number; skus: number }>();
    for (const r of scopedRows) {
      const cur = map.get(r.marca) || { brand: r.marca, units: 0, retailValue: 0, skus: 0 };
      cur.units += r.stock_actual;
      cur.retailValue += r.retailValue;
      cur.skus += 1;
      map.set(r.marca, cur);
    }
    return Array.from(map.values())
      .sort((a, b) => b.retailValue - a.retailValue)
      .slice(0, 6);
  }, [scopedRows]);

  const maxBrandVal = Math.max(...topBrandsValuation.map((b) => b.retailValue), 1);

  // 4. Resumen de Movimientos Kardex
  const kardexSummary = useMemo(() => {
    const counts = { ENTRADA: 0, SALIDA: 0, AJUSTE: 0, RESERVA: 0, LIBERACION: 0 };
    for (const m of movements) {
      if (m.tipo in counts) {
        counts[m.tipo as keyof typeof counts] += 1;
      }
    }
    return counts;
  }, [movements]);

  // 5. Tabla de Productos con Stock Bajo o Agotados
  const alertRows = useMemo(() => {
    return scopedRows
      .filter((r) => {
        if (r.status === 'NORMAL') return false;
        if (alertFilter === 'out' && r.status !== 'AGOTADO') return false;
        if (alertFilter === 'low' && r.status !== 'STOCK_BAJO') return false;
        if (alertSearch.trim()) {
          const q = alertSearch.toLowerCase();
          return (
            (r.producto_sku || '').toLowerCase().includes(q) ||
            (r.producto_nombre || '').toLowerCase().includes(q) ||
            r.categoria.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => a.stock_actual - b.stock_actual);
  }, [scopedRows, alertFilter, alertSearch]);

  const {
    currentPage: alertPage,
    setCurrentPage: setAlertPage,
    totalPages: alertTotalPages,
    totalItems: alertTotalItems,
    paginatedItems: paginatedAlertRows,
  } = useAdminPagination(alertRows, 15, [selectedCategory, alertFilter, alertSearch]);

  // Donut de salud de stock
  const healthTotal = Math.max(scopedRows.length, 1);
  const healthRadius = 52;
  const healthCirc = 2 * Math.PI * healthRadius;
  const normalDash = (kpis.normalCount / healthTotal) * healthCirc;
  const lowDash = (kpis.lowCount / healthTotal) * healthCirc;
  const outDash = (kpis.outCount / healthTotal) * healthCirc;

  const handleExportAlertsCSV = () => {
    const headers = 'SKU,Producto,Categoria,StockFisico,Reservado,Disponible,StockMinimo,Estado,ValorizacionCosto\n';
    const rows = alertRows
      .map(
        (r) =>
          `"${r.producto_sku}","${(r.producto_nombre || '').replace(/"/g, '""')}","${r.categoria}",${r.stock_actual},${r.stock_reservado},${r.available},${r.stock_minimo},"${r.status}",${r.costValue.toFixed(2)}`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `datacomp_stock_bajo_agotados_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5 font-sans w-full">
      {/* Compact Filter & Export Bar */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#FF3B1E] cursor-pointer"
        >
          <option value="all">Todas las categorías</option>
          {categories.map((c) => (
            <option key={String(c.id)} value={c.name || c.nombre || ''}>
              {c.name || c.nombre}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleExportAlertsCSV}
          className="bg-[#09090B] hover:bg-zinc-800 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Exportar Alertas CSV</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black text-blue-600 uppercase tracking-wider">
              Unidades en Almacén
            </span>
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Warehouse className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 tabular-nums">
            {kpis.totalUnits.toLocaleString('es-PE')} un.
          </p>
          <p className="text-xs text-slate-400 mt-1.5">
            {kpis.totalAvailable.toLocaleString('es-PE')} disponibles · {kpis.totalReserved} reservadas
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black text-slate-600 uppercase tracking-wider">
              Valorización (Costo)
            </span>
            <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 tabular-nums">
            {formatCurrency(kpis.totalCostValue)}
          </p>
          <p className="text-xs text-slate-400 mt-1.5">
            Capital invertido en {scopedRows.length} SKUs
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black text-emerald-600 uppercase tracking-wider">
              Valorización (Venta)
            </span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 tabular-nums">
            {formatCurrency(kpis.totalRetailValue)}
          </p>
          <p className="text-xs text-emerald-600 font-semibold mt-1.5">
            Margen potencial: {formatCurrency(kpis.potentialMargin)}
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black text-rose-600 uppercase tracking-wider">
              Alertas de Stock
            </span>
            <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-rose-600 tabular-nums">
            {kpis.alertTotal} SKUs
          </p>
          <p className="text-xs text-slate-400 mt-1.5">
            {kpis.outCount} agotados · {kpis.lowCount} stock bajo
          </p>
        </div>
      </div>

      {/* Charts Row 1: Unidades por Categoría + Valorización por Categoría */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Unidades por Categoría */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Unidades por Categoría</h3>
                <p className="text-xs text-slate-400">Distribución física de stock por familia</p>
              </div>
            </div>
          </div>

          <div className="space-y-3.5">
            {categoryStats.map((cat) => {
              const pct = (cat.units / maxCatUnits) * 100;
              return (
                <div key={cat.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                      <span>{cat.name}</span>
                      <span className="text-[11px] font-medium text-slate-400">({cat.skus} SKUs)</span>
                    </span>
                    <span className="font-extrabold text-slate-900 tabular-nums">
                      {cat.units.toLocaleString('es-PE')} un.
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(cat.units > 0 ? 4 : 0, pct)}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Valorización por Categoría (Costo vs Precio Venta) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Valorización por Categoría</h3>
                <p className="text-xs text-slate-400">Comparativa de valor a costo vs precio de venta</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-xs bg-slate-400" /> Costo
              </span>
              <span className="flex items-center gap-1.5 text-emerald-700">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Venta
              </span>
            </div>
          </div>

          <div className="space-y-3.5">
            {categoryStats.map((cat) => {
              const costPct = (cat.costValue / maxCatValue) * 100;
              const retailPct = (cat.retailValue / maxCatValue) * 100;
              return (
                <div key={cat.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-bold text-slate-800 truncate">{cat.name}</span>
                    <div className="flex items-center gap-3 text-[11px] tabular-nums shrink-0">
                      <span className="text-slate-500 font-semibold">{formatCurrency(cat.costValue)}</span>
                      <span className="text-emerald-700 font-black">{formatCurrency(cat.retailValue)}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-slate-400 rounded-full"
                        style={{ width: `${Math.max(cat.costValue > 0 ? 3 : 0, costPct)}%` }}
                      />
                    </div>
                    <div className="w-full h-2 bg-emerald-50 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${Math.max(cat.retailValue > 0 ? 3 : 0, retailPct)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Charts Row 2: Salud del Stock + Top Marcas por Valorización + Movimientos Kardex */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Salud del Inventario */}
        <div className="xl:col-span-4 bg-white rounded-3xl border border-slate-200/90 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Salud del Stock</h3>
            <p className="text-xs text-slate-400 mb-4">Estado de disponibilidad por SKU</p>
          </div>

          <div className="flex items-center justify-center gap-6 my-2">
            <div className="relative w-32 h-32 shrink-0">
              <svg viewBox="0 0 130 130" className="w-full h-full -rotate-90">
                <circle cx="65" cy="65" r={healthRadius} fill="none" stroke="#F1F5F9" strokeWidth="16" />
                <circle
                  cx="65"
                  cy="65"
                  r={healthRadius}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="16"
                  strokeDasharray={`${normalDash} ${healthCirc - normalDash}`}
                  strokeDashoffset={0}
                />
                <circle
                  cx="65"
                  cy="65"
                  r={healthRadius}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="16"
                  strokeDasharray={`${lowDash} ${healthCirc - lowDash}`}
                  strokeDashoffset={-normalDash}
                />
                <circle
                  cx="65"
                  cy="65"
                  r={healthRadius}
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="16"
                  strokeDasharray={`${outDash} ${healthCirc - outDash}`}
                  strokeDashoffset={-(normalDash + lowDash)}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-black text-slate-900">{scopedRows.length}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase">SKUs</span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs flex-1">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-bold text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Normal
                </span>
                <span className="font-black text-emerald-700 tabular-nums">{kpis.normalCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-bold text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Stock Bajo
                </span>
                <span className="font-black text-amber-700 tabular-nums">{kpis.lowCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-bold text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Agotado
                </span>
                <span className="font-black text-rose-700 tabular-nums">{kpis.outCount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Marcas por Valorización */}
        <div className="xl:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-5 shadow-2xs">
          <h3 className="text-sm font-extrabold text-slate-900">Top Marcas por Valorización</h3>
          <p className="text-xs text-slate-400 mb-4">Mayor capital en inventario (precio venta)</p>
          <div className="space-y-2.5">
            {topBrandsValuation.map((b, i) => (
              <div key={b.brand} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">
                    {i + 1}. {b.brand}{' '}
                    <span className="text-[11px] font-normal text-slate-400">({b.units} un.)</span>
                  </span>
                  <span className="font-extrabold text-slate-900 tabular-nums">
                    {formatCurrency(b.retailValue)}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#09090B] rounded-full"
                    style={{ width: `${Math.max(5, (b.retailValue / maxBrandVal) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actividad de Kardex */}
        <div className="xl:col-span-3 bg-white rounded-3xl border border-slate-200/90 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Resumen Kardex</h3>
            <p className="text-xs text-slate-400 mb-4">Últimos {movements.length} movimientos</p>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/70">
                <span className="font-bold text-emerald-800">Entradas</span>
                <span className="font-black text-emerald-700 tabular-nums">{kardexSummary.ENTRADA}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-rose-50/70">
                <span className="font-bold text-rose-800">Salidas</span>
                <span className="font-black text-rose-700 tabular-nums">{kardexSummary.SALIDA}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-blue-50/70">
                <span className="font-bold text-blue-800">Ajustes</span>
                <span className="font-black text-blue-700 tabular-nums">{kardexSummary.AJUSTE}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/70">
                <span className="font-bold text-amber-800">Reservas</span>
                <span className="font-black text-amber-700 tabular-nums">{kardexSummary.RESERVA}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla: Productos con Stock Bajo o Agotados */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <PackageX className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Productos con Stock Bajo o Agotados ({alertRows.length})
              </h3>
              <p className="text-xs text-slate-400">
                Artículos que requieren reposición prioritaria (stock ≤ mínimo)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={alertSearch}
                onChange={(e) => setAlertSearch(e.target.value)}
                placeholder="Buscar SKU o producto..."
                className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#FF3B1E]"
              />
            </div>

            <select
              value={alertFilter}
              onChange={(e) => setAlertFilter(e.target.value as any)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="all">Todos en alerta</option>
              <option value="out">Solo agotados (0)</option>
              <option value="low">Solo stock bajo</option>
            </select>

            {onNavigateToInventario && (
              <button
                type="button"
                onClick={onNavigateToInventario}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FF3B1E] hover:bg-[#d92d13] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                <span>Ir a Inventario</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">SKU</th>
                <th className="py-3.5 px-3">Producto</th>
                <th className="py-3.5 px-3">Categoría</th>
                <th className="py-3.5 px-3 text-center">Stock Físico</th>
                <th className="py-3.5 px-3 text-center">Reservado</th>
                <th className="py-3.5 px-3 text-center">Disponible</th>
                <th className="py-3.5 px-3 text-center">Mínimo</th>
                <th className="py-3.5 px-3 text-right">Valorizado (Costo)</th>
                <th className="py-3.5 px-4 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {alertRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    Excelente: no hay productos con stock bajo o agotado para este filtro.
                  </td>
                </tr>
              ) : (
                paginatedAlertRows.map((row) => (
                  <tr key={row.producto_id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4 font-bold text-[#FF3B1E] whitespace-nowrap">
                      {row.producto_sku}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-slate-900 block max-w-sm truncate">
                        {row.producto_nombre}
                      </span>
                      <span className="text-[11px] text-slate-400">{row.marca}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 font-semibold text-[11px]">
                        {row.categoria}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-black text-slate-900 tabular-nums">
                      {row.stock_actual}
                    </td>
                    <td className="py-3 px-3 text-center text-amber-700 font-bold tabular-nums">
                      {row.stock_reservado}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-slate-800 tabular-nums">
                      {row.available}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-500 font-bold tabular-nums">
                      {row.stock_minimo}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-700 tabular-nums">
                      {formatCurrency(row.costValue)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black border ${
                          row.status === 'AGOTADO'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {row.status === 'AGOTADO' ? 'AGOTADO' : 'STOCK BAJO'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <AdminPagination
          currentPage={alertPage}
          totalPages={alertTotalPages}
          totalItems={alertTotalItems}
          onPageChange={setAlertPage}
          itemLabel="productos en alerta"
        />
      </div>
    </div>
  );
};
