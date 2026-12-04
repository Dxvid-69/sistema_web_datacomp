import React, { useState } from 'react';
import { Inventario, Product } from '@/shared/types';
import {
  Warehouse,
  Boxes,
  AlertTriangle,
  Search,
  CheckCircle2,
  Lock,
  Unlock,
  Edit2,
  Save,
  X,
  ArrowRightLeft
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import { AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminInventariosSectionProps {
  inventories: Inventario[];
  products: Product[];
  onUpdateStock?: (producto_id: string | number, stock_actual: number) => void;
  onUpdateMinStock: (producto_id: string | number, min: number) => void;
  onNavigateToKardex?: () => void;
}

export const AdminInventariosSection: React.FC<AdminInventariosSectionProps> = ({
  inventories,
  products,
  onUpdateStock,
  onUpdateMinStock,
  onNavigateToKardex
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [filterStock, setFilterStock] = useState<'all' | 'critical' | 'available' | 'out'>('all');

  // Modal para editar stock / stock mínimo
  const [editingItem, setEditingItem] = useState<Inventario | null>(null);
  const [formStockActual, setFormStockActual] = useState<number>(0);
  const [formStockMinimo, setFormStockMinimo] = useState<number>(5);

  const totalUnits = inventories.reduce((acc, i) => acc + i.stock_actual, 0);
  const totalReserved = inventories.reduce((acc, i) => acc + i.stock_reservado, 0);
  const criticalItems = inventories.filter((i) => i.stock_actual <= i.stock_minimo);

  const filteredInventories = inventories.filter((i) => {
    const sku = (i.producto_sku || '').toLowerCase();
    const name = (i.producto_nombre || '').toLowerCase();
    const q = search.toLowerCase();
    const matchesSearch = sku.includes(q) || name.includes(q);

    const isOut = i.stock_actual === 0;
    const isCritical = i.stock_actual > 0 && i.stock_actual <= i.stock_minimo;
    const isAvailable = i.stock_actual > i.stock_minimo;

    const matchesStock =
      filterStock === 'all'
        ? true
        : filterStock === 'critical'
        ? isCritical
        : filterStock === 'out'
        ? isOut
        : isAvailable;

    return matchesSearch && matchesStock;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedInventories,
  } = useAdminPagination(filteredInventories, 15, [search, filterStock]);

  const handleOpenEdit = (item: Inventario) => {
    setEditingItem(item);
    setFormStockActual(item.stock_actual);
    setFormStockMinimo(item.stock_minimo);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    if (formStockActual < editingItem.stock_reservado) {
      addToast(
        'Error de Validación',
        `El stock físico no puede ser menor a las unidades reservadas (${editingItem.stock_reservado} un.).`,
        'error'
      );
      return;
    }

    if (formStockMinimo < 0) {
      addToast('Error', 'El stock mínimo no puede ser negativo.', 'error');
      return;
    }

    if (onUpdateStock) {
      onUpdateStock(editingItem.producto_id, formStockActual);
    }
    onUpdateMinStock(editingItem.producto_id, formStockMinimo);
    setEditingItem(null);
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                Unidades en Almacén
              </p>
              <h4 className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
                {totalUnits.toLocaleString()} un.
              </h4>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Warehouse className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-600 font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>{inventories.length} SKUs sincronizados</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                Stock Reservado (Pedidos)
              </p>
              <h4 className="text-2xl font-black text-amber-600 mt-1 tabular-nums">
                {totalReserved.toLocaleString()} un.
              </h4>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Comprometido en órdenes pendientes de empaque
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                Alertas de Stock Crítico
              </p>
              <h4 className="text-2xl font-black text-rose-600 mt-1 tabular-nums">
                {criticalItems.length} SKUs
              </h4>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Nivel igual o inferior al stock mínimo
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por SKU o nombre de producto..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#FF2D1A] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={filterStock}
            onChange={(e) => setFilterStock(e.target.value as any)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none bg-white text-slate-700 font-medium"
          >
            <option value="all">Todas las existencias</option>
            <option value="available">Con Stock Disponible</option>
            <option value="critical">Stock Crítico (≤ Mínimo)</option>
            <option value="out">Sin Stock (Agotado)</option>
          </select>

          {onNavigateToKardex && (
            <button
              type="button"
              onClick={onNavigateToKardex}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <ArrowRightLeft className="w-4 h-4 text-slate-600" />
              <span>Ver Kardex</span>
            </button>
          )}
        </div>
      </div>

      {/* Table: Entidad inventarios */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">Producto</th>
                <th className="py-3.5 px-3 text-center">Stock Físico</th>
                <th className="py-3.5 px-3 text-center">Reservado</th>
                <th className="py-3.5 px-3 text-center">Disponible</th>
                <th className="py-3.5 px-3 text-center">Stock Mínimo</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-3 text-center">Actualizado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedInventories.map((inv) => {
                const disponible = Math.max(0, inv.stock_actual - inv.stock_reservado);
                const isOut = inv.stock_actual === 0;
                const isCritical = inv.stock_actual > 0 && inv.stock_actual <= inv.stock_minimo;

                return (
                  <tr key={inv.producto_id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="text-xs font-bold text-[#FF3B1E] block">
                        {inv.producto_sku}
                      </span>
                      <span className="font-medium text-slate-900 block max-w-xs truncate">
                        {inv.producto_nombre || 'Hardware DataComp'}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span className="font-bold text-slate-900 text-xs tabular-nums">
                        {inv.stock_actual}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span className="inline-flex items-center gap-1 font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full text-xs tabular-nums">
                        <Lock className="w-3 h-3" />
                        <span>{inv.stock_reservado}</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span className="font-bold text-emerald-600 text-xs tabular-nums">
                        {disponible} un.
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-center font-bold text-slate-500 text-xs tabular-nums">
                      {inv.stock_minimo}
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                          isOut
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : isCritical
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {isOut ? 'AGOTADO' : isCritical ? 'STOCK CRÍTICO' : 'NORMAL'}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-center text-slate-400 text-xs">
                      {inv.updated_at ? new Date(inv.updated_at).toLocaleString() : 'Reciente'}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(inv)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#09090B] hover:text-white text-slate-700 text-xs font-bold transition-all cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Ajustar</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <AdminPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={setCurrentPage}
          itemLabel="SKUs"
        />
      </div>

      {/* Modal Editar Stock */}
      <AnimatePresence>
        {editingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingItem(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10"
            >
              <div className="bg-[#09090B] text-white p-5 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black">Ajustar Stock</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="p-1.5 text-white/70 hover:text-white rounded-full hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveItem} className="p-6 space-y-4">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80">
                  <p className="text-xs font-bold text-[#FF3B1E]">
                    {editingItem.producto_sku}
                  </p>
                  <p className="text-xs font-bold text-slate-800">
                    {editingItem.producto_nombre}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                    <span>Stock Reservado Actual:</span>
                    <span className="font-black text-amber-600">
                      {editingItem.stock_reservado} un.
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Stock Actual
                  </label>
                  <input
                    type="number"
                    min={editingItem.stock_reservado}
                    required
                    value={formStockActual}
                    onChange={(e) => setFormStockActual(parseInt(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Stock Mínimo
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={formStockMinimo}
                    onChange={(e) => setFormStockMinimo(parseInt(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white bg-[#FF2D1A] hover:bg-[#e02614] rounded-xl shadow-xs flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>Guardar</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
