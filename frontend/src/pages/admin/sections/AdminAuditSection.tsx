import React, { useState } from 'react';
import { Auditoria } from '@/shared/types';
import {
  History,
  Shield,
  Search,
  FileCode,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminAuditSectionProps {
  auditLogs: Auditoria[];
}

export const AdminAuditSection: React.FC<AdminAuditSectionProps> = ({ auditLogs }) => {
  const [search, setSearch] = useState('');
  const [filterEntity, setFilterEntity] = useState<string>('all');
  const [filterAction, setFilterAction] = useState<string>('all');
  const [selectedLog, setSelectedLog] = useState<Auditoria | null>(null);

  const filteredLogs = auditLogs.filter((log) => {
    const matchesEntity = filterEntity === 'all' ? true : log.entidad === filterEntity;
    const matchesAction = filterAction === 'all' ? true : log.accion === filterAction;
    const q = search.toLowerCase();
    const user = (log.usuario_nombre || '').toLowerCase();
    const ent = log.entidad.toLowerCase();
    const entId = String(log.entidad_id).toLowerCase();
    return matchesEntity && matchesAction && (user.includes(q) || ent.includes(q) || entId.includes(q));
  });

  const availableEntities = Array.from(
    new Set([
      'productos',
      'categorias',
      'subcategorias',
      'marcas',
      'compras',
      'inventarios',
      'pedidos',
      'envios',
      'comprobantes',
      'reclamos',
      'garantias_rma',
      'producto_resenas',
      'cupones',
      'clientes',
      'usuarios',
      ...auditLogs.map((l) => l.entidad).filter(Boolean),
    ]),
  ).sort();

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedLogs,
  } = useAdminPagination(filteredLogs, 15, [search, filterEntity, filterAction]);

  const getActionBadge = (accion: string) => {
    switch (accion) {
      case 'INSERT':
        return (
          <span className="inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Creación
          </span>
        );
      case 'UPDATE':
        return (
          <span className="inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            Modificación
          </span>
        );
      case 'DELETE':
        return (
          <span className="inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
            Eliminación
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            {accion}
          </span>
        );
    }
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Action / Search Bar: Using clean dropdown selectors */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por usuario, módulo o ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E] bg-slate-50"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterEntity}
            onChange={(e) => setFilterEntity(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none bg-slate-50 text-slate-700 focus:border-[#FF3B1E]"
          >
            <option value="all">Todas las entidades</option>
            {availableEntities.map((entity) => (
              <option key={entity} value={entity}>
                {entity}
              </option>
            ))}
          </select>

          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none bg-slate-50 text-slate-700 focus:border-[#FF3B1E]"
          >
            <option value="all">Todas las acciones</option>
            <option value="INSERT">Creaciones (INSERT)</option>
            <option value="UPDATE">Modificaciones (UPDATE)</option>
            <option value="DELETE">Eliminaciones (DELETE)</option>
          </select>
        </div>
      </div>

      {/* Logs Table (No # column, uniform text-xs font) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-semibold">
              <tr>
                <th className="py-3.5 px-4">Fecha y Hora</th>
                <th className="py-3.5 px-4">Usuario</th>
                <th className="py-3.5 px-4">Módulo</th>
                <th className="py-3.5 px-4 text-center">ID Registro</th>
                <th className="py-3.5 px-4 text-center">Acción</th>
                <th className="py-3.5 px-4 text-right">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-slate-400">
                    No se registran eventos de auditoría
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((log) => (
                  <tr key={String(log.id)} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 text-slate-600 text-xs whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString('es-PE', {
                        dateStyle: 'short',
                        timeStyle: 'short'
                      })}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 text-xs block">
                        {log.usuario_nombre || 'Sistema'}
                      </span>
                      <span className="text-slate-400 text-xs">
                        UID: {log.usuario_id || 'SYS'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                        {log.entidad}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center font-bold text-slate-800 text-xs">
                      #{log.entidad_id}
                    </td>

                    <td className="py-3.5 px-4 text-center">{getActionBadge(log.accion)}</td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedLog(log)}
                        className="text-xs font-bold text-[#FF3B1E] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <FileCode className="w-3.5 h-3.5" />
                        <span>Ver JSON Diff</span>
                      </button>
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
          itemLabel="registros de auditoría"
        />
      </div>

      {/* JSON Diff Viewer Modal */}
      <AnimatePresence>
        {selectedLog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedLog(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 flex flex-col max-h-[85vh]"
            >
              <div className="bg-[#09090B] text-white p-5 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black">
                    Registro de Auditoría #{selectedLog.id}
                  </h3>
                  <p className="text-xs text-white/60">
                    {selectedLog.entidad} #{selectedLog.entidad_id} · {selectedLog.accion}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedLog(null)}
                  className="p-1.5 text-white/70 hover:text-white rounded-full hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4 text-xs font-sans">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-bold text-slate-700 mb-2">Estado Anterior</h4>
                    <pre className="p-3 bg-slate-900 text-emerald-400 rounded-xl text-xs overflow-x-auto">
                      {selectedLog.anterior
                        ? JSON.stringify(selectedLog.anterior, null, 2)
                        : '// Null (Registro nuevo)'}
                    </pre>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-700 mb-2">Estado Nuevo</h4>
                    <pre className="p-3 bg-slate-900 text-sky-400 rounded-xl text-xs overflow-x-auto">
                      {selectedLog.nuevo
                        ? JSON.stringify(selectedLog.nuevo, null, 2)
                        : '// Null (Registro eliminado)'}
                    </pre>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedLog(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const AdminAuditoriasSection = AdminAuditSection;
