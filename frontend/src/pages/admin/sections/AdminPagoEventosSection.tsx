import React, { useState } from 'react';
import { PagoEvento } from '@/shared/types';
import {
  FileCode,
  Search,
  CheckCircle2,
  Clock,
  ExternalLink,
  X,
  CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminPagoEventosSectionProps {
  paymentEvents: PagoEvento[];
  onNavigateToPagos?: () => void;
}

export const AdminPagoEventosSection: React.FC<AdminPagoEventosSectionProps> = ({
  paymentEvents,
  onNavigateToPagos
}) => {
  const [search, setSearch] = useState('');
  const [filterProcesado, setFilterProcesado] = useState<string>('all');
  const [selectedEvent, setSelectedEvent] = useState<PagoEvento | null>(null);

  const filteredEvents = paymentEvents.filter((ev) => {
    const matchesProcesado =
      filterProcesado === 'all'
        ? true
        : filterProcesado === 'processed'
        ? ev.procesado
        : !ev.procesado;

    const q = search.toLowerCase();
    const prov = ev.proveedor.toLowerCase();
    const type = ev.tipo_evento.toLowerCase();
    const eventId = (ev.proveedor_evento_id || '').toLowerCase();
    const pagoId = String(ev.pago_id || '').toLowerCase();

    const matchesSearch =
      prov.includes(q) || type.includes(q) || eventId.includes(q) || pagoId.includes(q);

    return matchesProcesado && matchesSearch;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedEvents,
  } = useAdminPagination(filteredEvents, 15, [search, filterProcesado]);

  return (
    <div className="space-y-5 font-sans">
      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por tipo_evento (payment_intent.succeeded), evento_id o pago_id..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#FF2D1A] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={filterProcesado}
            onChange={(e) => setFilterProcesado(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none bg-white text-slate-700 font-medium"
          >
            <option value="all">Todos los Eventos</option>
            <option value="processed">Solo Procesados</option>
            <option value="pending">Pendientes / En cola</option>
          </select>

          {onNavigateToPagos && (
            <button
              type="button"
              onClick={onNavigateToPagos}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <CreditCard className="w-4 h-4 text-slate-600" />
              <span>Ver Pagos</span>
            </button>
          )}
        </div>
      </div>

      {/* Table: pago_eventos */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">Fecha y Hora</th>
                <th className="py-3.5 px-3">Pasarela</th>
                <th className="py-3.5 px-3">Evento</th>
                <th className="py-3.5 px-3">ID Externo</th>
                <th className="py-3.5 px-3">ID Pago</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4 text-slate-500 text-xs whitespace-nowrap">
                    {ev.recibido_en ? new Date(ev.recibido_en).toLocaleString() : '-'}
                  </td>

                  <td className="py-3.5 px-3 font-bold text-slate-900 uppercase text-xs">
                    {ev.proveedor}
                  </td>

                  <td className="py-3.5 px-3">
                    <span className="font-bold text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg block max-w-xs truncate">
                      {ev.tipo_evento}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-xs text-slate-500 truncate max-w-[150px]">
                    {ev.proveedor_evento_id || '—'}
                  </td>

                  <td className="py-3.5 px-3 text-xs">
                    {ev.pago_id ? (
                      <span className="font-bold text-slate-800">
                        #{ev.pago_id}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">Pendiente</span>
                    )}
                  </td>

                  <td className="py-3.5 px-3 text-center">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        ev.procesado
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {ev.procesado ? 'PROCESADO' : 'EN COLA'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(ev)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#09090B] hover:text-white text-slate-700 text-xs font-bold transition-all cursor-pointer"
                    >
                      <FileCode className="w-3.5 h-3.5" />
                      <span>Ver JSON</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <AdminPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={setCurrentPage}
          itemLabel="eventos"
        />
      </div>

      {/* Modal Inspector JSON */}
      <AnimatePresence>
        {selectedEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedEvent(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl bg-[#09090B] text-white rounded-3xl shadow-2xl border border-zinc-800 overflow-hidden z-10 p-6 flex flex-col max-h-[85vh]"
            >
              <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
                <div>
                  <span className="text-xs text-blue-400 uppercase font-bold">
                    Evento de Pago · ID #{selectedEvent.id}
                  </span>
                  <h3 className="text-base font-bold text-white">
                    {selectedEvent.tipo_evento}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="p-1.5 text-zinc-400 hover:text-white rounded-full hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-4 overflow-y-auto flex-1 text-xs text-zinc-300 bg-zinc-950 p-4 rounded-2xl border border-zinc-800 my-4">
                <pre className="whitespace-pre-wrap">
                  {typeof selectedEvent.contenido === 'string'
                    ? selectedEvent.contenido
                    : JSON.stringify(selectedEvent.contenido, null, 2)}
                </pre>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-zinc-800 text-xs text-zinc-400">
                <span>
                  Recibido: {selectedEvent.recibido_en ? new Date(selectedEvent.recibido_en).toLocaleString() : '-'}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="px-4 py-2 bg-white text-zinc-900 rounded-xl font-bold cursor-pointer hover:bg-zinc-200"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
