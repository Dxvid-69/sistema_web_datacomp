import React, { useState } from 'react';
import { Pago, PagoEstado } from '@/shared/types';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Search,
  ExternalLink,
  ShieldCheck,
  Zap,
  DollarSign,
  UserCheck
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminPagosSectionProps {
  payments: Pago[];
  onCapturePayment: (pago_id: string | number) => void;
  onRefundPayment: (pago_id: string | number, motivo: string) => void;
  onNavigateToMetodos?: () => void;
  onNavigateToEventos?: () => void;
}

export const AdminPagosSection: React.FC<AdminPagosSectionProps> = ({
  payments,
  onCapturePayment,
  onRefundPayment,
  onNavigateToMetodos,
  onNavigateToEventos
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [filterEstado, setFilterEstado] = useState<string>('all');

  const pagados = payments.filter((p) => p.estado === 'PAGADO' || p.estado === 'CAPTURADO');
  const totalCobrado = pagados.reduce((acc, p) => acc + p.monto, 0);
  const pendientes = payments.filter((p) => p.estado === 'PENDIENTE' || p.estado === 'PROCESANDO');
  const totalPendiente = pendientes.reduce((acc, p) => acc + p.monto, 0);

  const filteredPayments = payments.filter((p) => {
    const isMatchedState =
      filterEstado === 'all'
        ? true
        : filterEstado === 'PAGADO'
        ? p.estado === 'PAGADO' || p.estado === 'CAPTURADO'
        : p.estado === filterEstado;

    const q = search.toLowerCase();
    const orderNo = String(p.pedido_numero || p.pedido_id).toLowerCase();
    const opNo = (p.numero_operacion || '').toLowerCase();
    const stripeId = (p.stripe_payment_intent_id || '').toLowerCase();
    const cardLast = (p.tarjeta_ultimos4 || '').toLowerCase();

    const matchesSearch =
      orderNo.includes(q) ||
      opNo.includes(q) ||
      stripeId.includes(q) ||
      cardLast.includes(q);

    return isMatchedState && matchesSearch;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedPayments,
  } = useAdminPagination(filteredPayments, 15, [search, filterEstado]);

  const getEstadoBadge = (estado: PagoEstado) => {
    switch (estado) {
      case 'PAGADO':
      case 'CAPTURADO':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'AUTORIZADO':
      case 'PROCESANDO':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'PENDIENTE':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'FALLIDO':
      case 'CANCELADO':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'REEMBOLSADO':
      case 'PARCIAL_REEMBOLSO':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const handleVerifyManualPayment = (p: Pago) => {
    onCapturePayment(p.id);
    addToast(
      'Pago Verificado',
      `Pago de orden #${p.pedido_numero || p.pedido_id} verificado y acreditado exitosamente.`,
      'success'
    );
  };

  return (
    <div className="space-y-5 font-sans">
      {/* KPI Cards Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Acreditado en Cuenta
            </span>
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <h4 className="text-2xl font-black text-slate-900 mt-2">
            S/ {totalCobrado.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
          </h4>
          <p className="mt-2 text-xs text-slate-400">{pagados.length} pagos liquidados</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Por Verificar / Pendientes
            </span>
            <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <h4 className="text-2xl font-black text-amber-600 mt-2">
            S/ {totalPendiente.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
          </h4>
          <p className="mt-2 text-xs text-slate-400">{pendientes.length} transacciones por conciliar</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Transacciones
            </span>
            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <h4 className="text-2xl font-black text-slate-900 mt-2">
            {payments.length} registradas
          </h4>
          <p className="mt-2 text-xs text-slate-400">Transacciones procesadas por pasarela</p>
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
            placeholder="Buscar por Nº pedido, operación o tarjeta..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#FF2D1A] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none bg-white text-slate-700 font-medium"
          >
            <option value="all">Todos los Estados</option>
            <option value="PAGADO">PAGADO</option>
            <option value="PROCESANDO">PROCESANDO</option>
            <option value="PENDIENTE">PENDIENTE</option>
            <option value="REEMBOLSADO">REEMBOLSADO</option>
            <option value="FALLIDO">FALLIDO</option>
          </select>

          {onNavigateToEventos && (
            <button
              type="button"
              onClick={onNavigateToEventos}
              className="bg-[#09090B] hover:bg-zinc-800 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Eventos de Pago</span>
            </button>
          )}
        </div>
      </div>

      {/* Table: pagos */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">N° Pedido</th>
                <th className="py-3.5 px-3">Método de Pago</th>
                <th className="py-3.5 px-3">N° Operación / Pasarela</th>
                <th className="py-3.5 px-3 text-right">Monto</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-3 text-center">Fecha Pago / Conciliación</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedPayments.map((p) => {
                const isPagado = p.estado === 'PAGADO' || p.estado === 'CAPTURADO';
                const isPendiente = p.estado === 'PENDIENTE' || p.estado === 'PROCESANDO';
                const isReembolsado = p.estado === 'REEMBOLSADO';

                return (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-xs text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                        #{p.pedido_numero || p.pedido_id}
                      </span>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="font-bold text-slate-900 block text-xs">{p.metodo_nombre}</span>
                      {p.tarjeta_marca && (
                        <span className="text-xs text-slate-500">
                          {p.tarjeta_marca.toUpperCase()} **** {p.tarjeta_ultimos4}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-xs">
                      {p.numero_operacion ? (
                        <div>
                          <span className="font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded block w-fit">
                            Op: {p.numero_operacion}
                          </span>
                          {p.verificado_por_nombre && (
                            <span className="text-xs text-slate-400 block mt-0.5 flex items-center gap-1">
                              <UserCheck className="w-3 h-3 text-emerald-600" />
                              {p.verificado_por_nombre}
                            </span>
                          )}
                        </div>
                      ) : p.stripe_payment_intent_id ? (
                        <div>
                          <span className="text-slate-700 block truncate max-w-[170px]">
                            {p.stripe_payment_intent_id}
                          </span>
                          {p.stripe_estado && (
                            <span className="text-xs text-slate-400 block">
                              Stripe: {p.stripe_estado}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs">Sin referencia</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-right">
                      <span className="font-bold text-slate-900 text-xs tabular-nums block">
                        S/ {p.monto.toFixed(2)}
                      </span>
                      <span className="text-xs text-slate-400">{p.moneda}</span>
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full border ${getEstadoBadge(
                          p.estado
                        )}`}
                      >
                        {p.estado === 'CAPTURADO' ? 'PAGADO' : p.estado}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-center text-xs text-slate-500">
                      {p.pagado_en ? new Date(p.pagado_en).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {isPendiente && (
                          <button
                            type="button"
                            onClick={() => handleVerifyManualPayment(p)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-1.5 rounded-xl shadow-2xs transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Verificar Pago</span>
                          </button>
                        )}

                        {isPagado && !isReembolsado && (
                          <button
                            type="button"
                            onClick={() => {
                              const motivo = prompt('Ingrese el motivo del reembolso total:');
                              if (motivo) onRefundPayment(p.id, motivo);
                            }}
                            className="p-1.5 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors cursor-pointer"
                            title="Reembolsar Transacción"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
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
          itemLabel="pagos"
        />
      </div>
    </div>
  );
};
