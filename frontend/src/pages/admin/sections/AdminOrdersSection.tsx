import React, { useState } from 'react';
import { Order, OrderStatus } from '@/shared/types';
import {
  Search,
  Eye,
  Download,
  Edit2,
  Save,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminOrdersSectionProps {
  orders: Order[];
  onSelectOrder: (order: Order) => void;
  onUpdateOrderStatus: (orderId: string, newStatus: OrderStatus) => void;
}

export const AdminOrdersSection: React.FC<AdminOrdersSectionProps> = ({
  orders,
  onSelectOrder,
  onUpdateOrderStatus
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>('CONFIRMADO');

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.customer.firstName.toLowerCase().includes(search.toLowerCase()) ||
      o.customer.lastName.toLowerCase().includes(search.toLowerCase()) ||
      o.customer.email.toLowerCase().includes(search.toLowerCase()) ||
      (o.trackingNumber && o.trackingNumber.toLowerCase().includes(search.toLowerCase()));

    let matchesStatus = true;
    if (statusFilter !== 'all') {
      const st = (o.estado || o.status || '').toUpperCase();
      if (statusFilter === 'PENDIENTE') matchesStatus = st === 'PENDIENTE';
      else if (statusFilter === 'CONFIRMADO') matchesStatus = st === 'CONFIRMADO';
      else if (statusFilter === 'COMPLETADO') matchesStatus = st === 'COMPLETADO' || st === 'FINALIZADO' || st === 'ENTREGADO';
      else if (statusFilter === 'CANCELADO') matchesStatus = st === 'CANCELADO';
      else matchesStatus = (o.status === statusFilter || o.estado === statusFilter);
    }

    return matchesSearch && matchesStatus;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedOrders,
  } = useAdminPagination(filteredOrders, 15, [search, statusFilter]);

  const getStatusBadge = (status: OrderStatus) => {
    const s = String(status).toUpperCase();
    switch (s) {
      case 'COMPLETADO':
      case 'FINALIZADO':
      case 'ENTREGADO':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'CONFIRMADO':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'PENDIENTE':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'PREPARANDO':
      case 'PROCESANDO':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'LISTO_DESPACHO':
      case 'ENVIADO':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'CANCELADO':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const formatStatus = (status: OrderStatus) => {
    const s = String(status).toUpperCase();
    switch (s) {
      case 'COMPLETADO':
      case 'FINALIZADO':
      case 'ENTREGADO':
        return 'Completado';
      case 'CONFIRMADO':
        return 'Confirmado';
      case 'PENDIENTE':
        return 'Pendiente';
      case 'CANCELADO':
        return 'Cancelado';
      case 'PREPARANDO':
      case 'PROCESANDO':
        return 'Preparando';
      case 'LISTO_DESPACHO':
      case 'ENVIADO':
        return 'Listo Despacho';
      default:
        return s;
    }
  };

  const handleOpenEditStatus = (order: Order) => {
    setEditingOrder(order);
    const curr = (order.estado || order.status || 'PENDIENTE').toUpperCase() as OrderStatus;
    setNewStatus(curr === 'FINALIZADO' ? 'COMPLETADO' : curr);
  };

  const handleSaveStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingOrder) {
      onUpdateOrderStatus(editingOrder.id, newStatus);
      setEditingOrder(null);
    }
  };

  const handleExportCSV = () => {
    const headers = 'ID,Cliente,Email,Fecha,MetodoPago,Total,Estado\n';
    const rows = filteredOrders
      .map(
        (o) =>
          `"${o.id}","${o.customer.firstName} ${o.customer.lastName}","${o.customer.email}","${o.date}","${o.payment.method}","${o.total}","${o.estado || o.status}"`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `datacomp_pedidos_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Top Controls Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search & Status Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por orden, cliente, correo o tracking..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#09090B] outline-none"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none bg-slate-50 text-slate-700 focus:border-[#FF3B1E] cursor-pointer"
            >
              <option value="all">Todos los estados</option>
              <option value="PENDIENTE">Pendientes</option>
              <option value="CONFIRMADO">Confirmados</option>
              <option value="COMPLETADO">Completados</option>
              <option value="CANCELADO">Cancelados</option>
            </select>

            <button
              onClick={handleExportCSV}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-4 py-2 rounded-xl border border-slate-200 transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Exportar CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
              <tr>
                <th className="py-3.5 px-4">N° Pedido</th>
                <th className="py-3.5 px-3">Cliente</th>
                <th className="py-3.5 px-3">Fecha</th>
                <th className="py-3.5 px-3">Destino</th>
                <th className="py-3.5 px-3">Total</th>
                <th className="py-3.5 px-3">Estado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedOrders.map((order) => {
                const currentStatus = order.estado || order.status;
                const badgeClass = getStatusBadge(currentStatus);

                return (
                  <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 block text-xs">#{order.id}</span>
                      <span className="text-xs text-slate-400">
                        {order.items.length} {order.items.length === 1 ? 'artículo' : 'artículos'}
                      </span>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="font-bold text-slate-900 block text-xs">
                        {order.customer.firstName} {order.customer.lastName}
                      </span>
                      <span className="text-xs text-slate-500">{order.customer.phone}</span>
                    </td>

                    <td className="py-3.5 px-3 text-slate-500 text-xs">{order.date}</td>

                    <td className="py-3.5 px-3">
                      <p className="text-slate-800 font-semibold truncate max-w-[150px] text-xs">
                        {order.shipping.district || order.shipping.department}
                      </p>
                      {order.trackingNumber ? (
                        <span className="text-xs font-bold text-[#FF3B1E] block">
                          {order.trackingNumber}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Sin guía</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="font-black text-[#09090B] text-sm tabular-nums block">
                        S/ {order.total.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        {order.payment.method}
                      </span>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeClass}`}>
                        {formatStatus(currentStatus)}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEditStatus(order)}
                          className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                          title="Actualizar estado"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectOrder(order)}
                          className="bg-zinc-100 hover:bg-[#09090B] text-[#09090B] hover:text-white p-2 rounded-xl transition-all shadow-2xs cursor-pointer"
                          title="Ver detalle completo"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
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
          itemLabel="pedidos"
        />
      </div>

      {/* Modal: Cambiar Estado del Pedido */}
      <AnimatePresence>
        {editingOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingOrder(null)}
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
                  <h3 className="text-base font-black">
                    Actualizar Estado del Pedido
                  </h3>
                  <p className="text-xs text-white/60">
                    Pedido #{editingOrder.id} · {editingOrder.customer.firstName} {editingOrder.customer.lastName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="p-1.5 text-white/70 hover:text-white rounded-full hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveStatus} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Nuevo Estado
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                  >
                    <option value="PENDIENTE">PENDIENTE</option>
                    <option value="CONFIRMADO">CONFIRMADO</option>
                    <option value="COMPLETADO">COMPLETADO</option>
                    <option value="CANCELADO">CANCELADO</option>
                  </select>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs text-slate-600 space-y-1">
                  <p className="font-semibold text-slate-900">Total: S/ {editingOrder.total.toLocaleString()}</p>
                  <p>Medio de Pago: <span className="font-bold uppercase">{editingOrder.payment.method}</span></p>
                  <p>Artículos: {editingOrder.items.length}</p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingOrder(null)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white bg-[#FF3B1E] hover:bg-[#d92d13] rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Guardar Estado</span>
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

export const AdminPedidosSection = AdminOrdersSection;
