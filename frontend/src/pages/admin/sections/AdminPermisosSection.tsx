import React, { useState } from 'react';
import { Permiso } from '@/shared/types';
import {
  Key,
  Search,
  CheckCircle2,
  Lock,
  Plus,
  Save,
  X,
  Shield,
  UserCog
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import { AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminPermisosSectionProps {
  permissions: Permiso[];
  onAddPermission?: (permiso: Omit<Permiso, 'id'>) => void;
  onNavigateToUsuarios?: () => void;
  onNavigateToRoles?: () => void;
}

export const AdminPermisosSection: React.FC<AdminPermisosSectionProps> = ({
  permissions,
  onAddPermission,
  onNavigateToUsuarios,
  onNavigateToRoles
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [descripcion, setDescripcion] = useState('');

  const filteredPermissions = permissions.filter((p) => {
    const q = search.toLowerCase();
    return p.codigo.toLowerCase().includes(q) || (p.descripcion || '').toLowerCase().includes(q);
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedPermissions,
  } = useAdminPagination(filteredPermissions, 15, [search]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigo.trim() || !descripcion.trim()) return;

    if (onAddPermission) {
      onAddPermission({
        codigo: codigo.trim().toUpperCase(),
        descripcion: descripcion.trim()
      });
      addToast('Permiso Creado', `Se agregó el permiso ${codigo.trim()}.`, 'success');
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Search & Actions Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código de permiso o descripción..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#FF2D1A] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onNavigateToUsuarios && (
            <button
              type="button"
              onClick={onNavigateToUsuarios}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-3.5 py-2 rounded-xl transition-all cursor-pointer"
            >
              <span>Ver Usuarios</span>
            </button>
          )}

          {onNavigateToRoles && (
            <button
              type="button"
              onClick={onNavigateToRoles}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-3.5 py-2 rounded-xl transition-all cursor-pointer"
            >
              <span>Ver Roles</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setCodigo('');
              setDescripcion('');
              setIsModalOpen(true);
            }}
            className="bg-[#09090B] hover:bg-black text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Permiso</span>
          </button>
        </div>
      </div>

      {/* Table: permisos */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">Código</th>
                <th className="py-3.5 px-3">Descripción</th>
                <th className="py-3.5 px-3 text-center">Tipo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedPermissions.map((p) => {
                const isDelete = p.codigo.includes('ELIMINAR') || p.codigo.includes('ANULAR') || p.codigo.includes('REEMBOLSAR');

                return (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-xs text-purple-700 bg-purple-50 px-2.5 py-1 rounded-xl border border-purple-200/60">
                        {p.codigo}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 font-medium text-slate-700 text-xs">
                      {p.descripcion}
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isDelete
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {isDelete ? 'CRÍTICA / PRIVILEGIADA' : 'OPERATIVA NORMAL'}
                      </span>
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
          itemLabel="permisos"
        />
      </div>

      {/* Modal Crear */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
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
                  <h3 className="text-base font-black">Nuevo Permiso</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 text-white/70 hover:text-white rounded-full hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    codigo (Clave de Privilegio)
                  </label>
                  <input
                    type="text"
                    required
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                    placeholder="Ej. REPORTES_FINANCIEROS_EXPORTAR"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    descripcion (Explicación del Alcance)
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    placeholder="Ej. Permite exportar balances contables a formato Excel y PDF."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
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
