import React, { useState } from 'react';
import { Compra, CompraEstado, CompraDetalle, Proveedor, Product } from '@/shared/types';
import {
  ShoppingBag,
  Plus,
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  X,
  Save,
  Trash2,
  Building2,
  Calendar
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import { AdminPagination, useAdminPagination } from '@/shared/ui';

interface FormItemRow {
  producto_id: string | number;
  cantidad: number;
  costo_unitario: number;
}

interface AdminComprasSectionProps {
  compras: Compra[];
  proveedores: Proveedor[];
  products: Product[];
  onAddCompra: (compra: Omit<Compra, 'id'>) => void;
  onUpdateCompraEstado: (id: string | number, nuevoEstado: CompraEstado) => void;
  onNavigateToProveedores?: () => void;
  onNavigateToInventarios?: () => void;
}

export const AdminComprasSection: React.FC<AdminComprasSectionProps> = ({
  compras,
  proveedores,
  products,
  onAddCompra,
  onUpdateCompraEstado,
  onNavigateToProveedores,
  onNavigateToInventarios
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [filterEstado, setFilterEstado] = useState<string>('all');

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedCompra, setSelectedCompra] = useState<Compra | null>(null);

  // Form state for new purchase
  const [proveedorId, setProveedorId] = useState<string | number>(proveedores[0]?.id || 1);
  const [fecha, setFecha] = useState<string>(new Date().toISOString().split('T')[0]);
  const [observacion, setObservacion] = useState<string>('');
  const [items, setItems] = useState<FormItemRow[]>([
    {
      producto_id: products[0]?.id || 'prod-01',
      cantidad: 1,
      costo_unitario: products[0]?.costo || 1000
    }
  ]);

  const filteredCompras = compras.filter((c) => {
    const q = search.toLowerCase();
    const matchesSearch =
      c.numero.toLowerCase().includes(q) ||
      (c.proveedor_nombre || '').toLowerCase().includes(q) ||
      (c.observacion || '').toLowerCase().includes(q);

    const matchesEstado = filterEstado === 'all' ? true : c.estado === filterEstado;
    return matchesSearch && matchesEstado;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedCompras,
  } = useAdminPagination(filteredCompras, 15, [search, filterEstado]);

  const getEstadoBadge = (estado: CompraEstado) => {
    switch (estado) {
      case 'RECIBIDA':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'PENDIENTE':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'ANULADA':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const formatEstado = (estado: CompraEstado) => {
    switch (estado) {
      case 'RECIBIDA':
        return 'Recibida';
      case 'PENDIENTE':
        return 'Pendiente';
      case 'ANULADA':
        return 'Anulada';
      default:
        return estado;
    }
  };

  const handleAddItemRow = () => {
    const firstProd = products[0];
    setItems((prev) => [
      ...prev,
      {
        producto_id: firstProd?.id || 'prod-01',
        cantidad: 1,
        costo_unitario: firstProd?.costo || 1000
      }
    ]);
  };

  const handleUpdateItemRow = (index: number, updates: Partial<FormItemRow>) => {
    setItems((prev) =>
      prev.map((row, idx) => {
        if (idx !== index) return row;
        const updated = { ...row, ...updates };
        if (updates.producto_id) {
          const prod = products.find((p) => p.id === updates.producto_id);
          if (prod) {
            updated.costo_unitario = prod.costo || prod.price ? Math.round((prod.price || 1000) * 0.8) : 500;
          }
        }
        return updated;
      })
    );
  };

  const handleRemoveItemRow = (index: number) => {
    if (items.length <= 1) {
      addToast('Aviso', 'La orden de compra debe tener al menos un ítem.', 'info');
      return;
    }
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Calculations
  const calculatedSubtotal = items.reduce(
    (acc, it) => acc + (it.cantidad * it.costo_unitario),
    0
  );
  const calculatedImpuesto = calculatedSubtotal * 0.18;
  const calculatedTotal = calculatedSubtotal + calculatedImpuesto;

  const handleOpenCreate = () => {
    setProveedorId(proveedores[0]?.id || 1);
    setFecha(new Date().toISOString().split('T')[0]);
    setObservacion('');
    const firstProd = products[0];
    setItems([
      {
        producto_id: firstProd?.id || 'prod-01',
        cantidad: 2,
        costo_unitario: firstProd?.costo || 1000
      }
    ]);
    setIsCreateOpen(true);
  };

  const handleSaveCompra = (e: React.FormEvent) => {
    e.preventDefault();
    const prov = proveedores.find((p) => String(p.id) === String(proveedorId));
    const nextNumber = `COM-2026-${String(compras.length + 1).padStart(4, '0')}`;

    const detalles: CompraDetalle[] = items.map((it, idx) => {
      const prod = products.find((p) => p.id === it.producto_id);
      return {
        id: idx + 1,
        producto_id: it.producto_id,
        producto_nombre: prod?.name || prod?.nombre || 'Producto',
        producto_sku: prod?.sku || 'SKU',
        cantidad: Number(it.cantidad),
        costo_unitario: Number(it.costo_unitario),
        subtotal: Number(it.cantidad) * Number(it.costo_unitario)
      };
    });

    onAddCompra({
      numero: nextNumber,
      proveedor_id: proveedorId,
      proveedor_nombre: prov?.nombre || 'Proveedor',
      proveedor_ruc: prov?.ruc || '—',
      usuario_id: 1,
      usuario_nombre: 'David Valdivia (Admin)',
      fecha,
      moneda: 'PEN',
      subtotal: calculatedSubtotal,
      impuesto: calculatedImpuesto,
      total: calculatedTotal,
      estado: 'PENDIENTE',
      observacion: observacion.trim() || undefined,
      recibida_en: null,
      detalles
    });

    addToast('Compra Registrada', `Orden ${nextNumber} registrada como PENDIENTE.`, 'success');
    setIsCreateOpen(false);
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Filter, Search & Create Action */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por N° compra, proveedor u observación..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none bg-slate-50 text-slate-700 focus:border-[#FF3B1E]"
          >
            <option value="all">Todos los estados</option>
            <option value="PENDIENTE">Pendientes</option>
            <option value="RECIBIDA">Recibidas</option>
            <option value="ANULADA">Anuladas</option>
          </select>

          <button
            onClick={handleOpenCreate}
            className="bg-[#FF3B1E] hover:bg-[#d92d13] text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Orden de Compra</span>
          </button>
        </div>
      </div>

      {/* Table: compras (No # column, uniform text-xs font) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-semibold">
              <tr>
                <th className="py-3.5 px-4">N° Compra</th>
                <th className="py-3.5 px-3">Proveedor</th>
                <th className="py-3.5 px-3">Fecha</th>
                <th className="py-3.5 px-3 text-right">Subtotal</th>
                <th className="py-3.5 px-3 text-right">Total (Inc. IGV)</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-3">Recepción</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredCompras.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-xs text-slate-400">
                    No se encontraron órdenes de compra
                  </td>
                </tr>
              ) : (
                paginatedCompras.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900 text-xs">
                      {c.numero}
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="font-bold text-slate-900 text-xs block">
                        {c.proveedor_nombre}
                      </span>
                      {c.proveedor_ruc && (
                        <span className="text-slate-400 text-xs">
                          RUC: {c.proveedor_ruc}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-slate-600 text-xs">
                      {c.fecha}
                    </td>

                    <td className="py-3.5 px-3 text-right text-slate-600 text-xs tabular-nums">
                      S/ {c.subtotal.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                    </td>

                    <td className="py-3.5 px-3 text-right font-bold text-slate-900 text-xs tabular-nums">
                      S/ {c.total.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getEstadoBadge(
                          c.estado
                        )}`}
                      >
                        {formatEstado(c.estado)}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-slate-500 text-xs">
                      {c.recibida_en ? (
                        <span className="text-emerald-700 font-medium">
                          {new Date(c.recibida_en).toLocaleDateString('es-PE')}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedCompra(c)}
                          className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Ver detalle de la compra"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {c.estado === 'PENDIENTE' && (
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`¿Marcar como RECIBIDA la orden ${c.numero}? Esto confirmará el ingreso físico a almacén.`)) {
                                onUpdateCompraEstado(c.id, 'RECIBIDA');
                                addToast('Compra Recibida', `Orden ${c.numero} ingresada a inventario.`, 'success');
                              }
                            }}
                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                            title="Confirmar recepción en almacén"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <AdminPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={setCurrentPage}
          itemLabel="órdenes de compra"
        />
      </div>

      {/* Modal: Ver Detalle de Compra */}
      <AnimatePresence>
        {selectedCompra && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCompra(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 flex flex-col max-h-[90vh]"
            >
              <div className="bg-[#09090B] text-white p-5 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black">
                    Detalle de Orden {selectedCompra.numero}
                  </h3>
                  <p className="text-xs text-white/60">
                    Proveedor: {selectedCompra.proveedor_nombre} · Fecha: {selectedCompra.fecha}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCompra(null)}
                  className="p-1.5 text-white/70 hover:text-white rounded-full hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4">
                {/* Header Info */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs">
                  <div>
                    <span className="text-slate-400 block font-medium">Estado</span>
                    <span className={`inline-flex items-center px-2 py-0.5 mt-1 rounded-full text-xs font-semibold border ${getEstadoBadge(selectedCompra.estado)}`}>
                      {formatEstado(selectedCompra.estado)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Proveedor</span>
                    <span className="font-bold text-slate-800 block mt-1 truncate">{selectedCompra.proveedor_nombre}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Registrado Por</span>
                    <span className="font-bold text-slate-800 block mt-1">{selectedCompra.usuario_nombre || 'Admin'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Moneda</span>
                    <span className="font-bold text-slate-800 block mt-1">PEN (S/)</span>
                  </div>
                </div>

                {selectedCompra.observacion && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="font-bold text-slate-800">Observación:</span> {selectedCompra.observacion}
                  </p>
                )}

                {/* Items Table */}
                <div>
                  <h4 className="text-xs font-bold text-slate-800 mb-2">
                    Artículos de la Orden ({selectedCompra.detalles?.length || 0})
                  </h4>
                  <div className="border border-slate-200 rounded-2xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-3">Producto / SKU</th>
                          <th className="py-2.5 px-3 text-center">Cantidad</th>
                          <th className="py-2.5 px-3 text-right">Costo Unit.</th>
                          <th className="py-2.5 px-3 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {(selectedCompra.detalles || []).map((it, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="py-2.5 px-3">
                              <span className="font-bold text-slate-900 block">{it.producto_nombre}</span>
                              <span className="text-slate-400 text-xs">{it.producto_sku}</span>
                            </td>
                            <td className="py-2.5 px-3 text-center font-bold text-slate-800">
                              {it.cantidad} un.
                            </td>
                            <td className="py-2.5 px-3 text-right text-slate-600 tabular-nums">
                              S/ {it.costo_unitario.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-bold text-slate-900 tabular-nums">
                              S/ {it.subtotal.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Totals Summary */}
                <div className="flex justify-end pt-2">
                  <div className="w-64 space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span className="tabular-nums font-medium">S/ {selectedCompra.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>IGV (18%)</span>
                      <span className="tabular-nums font-medium">S/ {selectedCompra.impuesto.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-black text-slate-900 pt-1 border-t border-slate-200">
                      <span>Total</span>
                      <span className="tabular-nums text-[#FF3B1E]">S/ {selectedCompra.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  {selectedCompra.estado === 'PENDIENTE' ? (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateCompraEstado(selectedCompra.id, 'RECIBIDA');
                        setSelectedCompra((prev) => prev ? { ...prev, estado: 'RECIBIDA', recibida_en: new Date().toISOString() } : null);
                        addToast('Compra Recibida', `Orden ingresada con éxito.`, 'success');
                      }}
                      className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirmar Recepción</span>
                    </button>
                  ) : (
                    <span className="text-xs text-slate-500 font-medium">
                      Recepción completada el {selectedCompra.recibida_en ? new Date(selectedCompra.recibida_en).toLocaleString('es-PE') : '—'}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedCompra(null)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer ml-auto"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Crear Orden de Compra */}
      <AnimatePresence>
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 flex flex-col max-h-[92vh]"
            >
              <div className="bg-[#09090B] text-white p-5 flex items-center justify-between shrink-0">
                <h3 className="text-base font-black">
                  Registrar Orden de Compra
                </h3>
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="p-1.5 text-white/70 hover:text-white rounded-full hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveCompra} className="p-6 overflow-y-auto space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Proveedor <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={proveedorId}
                      onChange={(e) => setProveedorId(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    >
                      {proveedores.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.nombre} {p.ruc ? `(RUC ${p.ruc})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Fecha de Compra <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={fecha}
                      onChange={(e) => setFecha(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Observación / Referencia
                  </label>
                  <input
                    type="text"
                    value={observacion}
                    onChange={(e) => setObservacion(e.target.value)}
                    placeholder="Ej. Lote de reposición mensual para tienda Miraflores"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                  />
                </div>

                {/* Dynamic Items Rows */}
                <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/90 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200/70">
                    <h4 className="text-xs font-extrabold text-slate-900">
                      Productos a Adquirir
                    </h4>
                    <button
                      type="button"
                      onClick={handleAddItemRow}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-800 text-xs font-bold transition-all shadow-2xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Agregar Producto</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {items.map((row, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white p-2.5 rounded-xl border border-slate-200"
                      >
                        <div className="flex-1">
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5 sm:hidden">
                            Producto
                          </label>
                          <select
                            value={row.producto_id}
                            onChange={(e) => handleUpdateItemRow(idx, { producto_id: e.target.value })}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#FF3B1E]"
                          >
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.sku} - {p.name || p.nombre}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="w-24">
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5 sm:hidden">
                            Cant.
                          </label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={row.cantidad}
                            onChange={(e) => handleUpdateItemRow(idx, { cantidad: parseInt(e.target.value) || 1 })}
                            placeholder="Cant."
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 text-center focus:outline-none focus:border-[#FF3B1E]"
                          />
                        </div>

                        <div className="w-32">
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5 sm:hidden">
                            Costo Unit. (S/)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min={0.1}
                            required
                            value={row.costo_unitario}
                            onChange={(e) => handleUpdateItemRow(idx, { costo_unitario: parseFloat(e.target.value) || 0 })}
                            placeholder="Costo"
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 text-right focus:outline-none focus:border-[#FF3B1E]"
                          />
                        </div>

                        <div className="w-28 text-right pr-2 font-bold text-slate-900 text-xs hidden sm:block">
                          S/ {(row.cantidad * row.costo_unitario).toFixed(2)}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveItemRow(idx)}
                          className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer self-end sm:self-center"
                          title="Quitar ítem"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Summary calculation */}
                <div className="flex justify-end pt-2">
                  <div className="w-64 space-y-1.5 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal:</span>
                      <span className="tabular-nums font-bold">S/ {calculatedSubtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>IGV (18%):</span>
                      <span className="tabular-nums font-bold">S/ {calculatedImpuesto.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-black text-slate-900 pt-1.5 border-t border-slate-200">
                      <span>Total Compra:</span>
                      <span className="tabular-nums text-[#FF3B1E]">S/ {calculatedTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-bold text-white bg-[#FF3B1E] hover:bg-[#d92d13] rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Guardar Orden de Compra</span>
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

