import React, { useState } from 'react';
import { Rol } from '@/shared/types';
import {
  Shield,
  Plus,
  Search,
  CheckCircle2,
  Edit2,
  Trash2,
  Save,
  X,
  KeyRound,
  UserCog
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import { AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminRolesSectionProps {
  roles: Rol[];
  onAddRole?: (role: Omit<Rol, 'id'>) => void;
  onNavigateToUsuarios?: () => void;
  onNavigateToPermisos?: () => void;
}

export const AdminRolesSection: React.FC<AdminRolesSectionProps> = ({
  roles,
  onAddRole,
  onNavigateToUsuarios,
  onNavigateToPermisos
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [nombre, setNombre] = useState('');

  const filteredRoles = roles.filter((r) => {
    const q = search.toLowerCase();
    return r.codigo.toLowerCase().includes(q) || r.nombre.toLowerCase().includes(q);
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedRoles,
  } = useAdminPagination(filteredRoles, 15, [search]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigo.trim() || !nombre.trim()) return;

    if (onAddRole) {
      onAddRole({
        codigo: codigo.trim().toUpperCase(),
        nombre: nombre.trim()
      });
      addToast('Rol Creado', `Se agregó el rol ${codigo.trim()}.`, 'success');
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
            placeholder="Buscar por código de rol o nombre..."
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

          {onNavigateToPermisos && (
            <button
              type="button"
              onClick={onNavigateToPermisos}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-3.5 py-2 rounded-xl transition-all cursor-pointer"
            >
              <span>Ver Permisos</span>
            </button>
          )}
        </div>
      </div>

      {/* Table: roles */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">Código</th>
                <th className="py-3.5 px-3">Nombre</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedRoles.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-xs text-blue-700 bg-blue-50 px-2.5 py-1 rounded-xl border border-blue-200/60">
                      {r.codigo}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 font-bold text-slate-900 text-xs">
                    {r.nombre}
                  </td>

                  <td className="py-3.5 px-3 text-center">
                    <span className="inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> ACTIVO
                    </span>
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
          itemLabel="roles"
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
                  <h3 className="text-base font-black">Nuevo Rol</h3>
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
                    codigo (Clave Única en Mayúsculas)
                  </label>
                  <input
                    type="text"
                    required
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                    placeholder="Ej. AUDITOR_EXTERNO"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    nombre (Nombre Descriptivo)
                  </label>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Auditor de Inventarios y Balances"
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
