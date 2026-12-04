import React, { useState } from 'react';
import { Usuario, Rol } from '@/shared/types';
import {
  UserCog,
  Shield,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Edit2,
  Trash2,
  Mail,
  Phone,
  Lock,
  Save,
  X
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import { ToggleSwitch, AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminUsuariosSectionProps {
  users: Usuario[];
  roles: Rol[];
  onAddUser: (user: Omit<Usuario, 'id'>) => void;
  onUpdateUser: (id: string | number, updates: Partial<Usuario>) => void;
  onDeleteUser: (id: string | number) => void;
  onNavigateToRoles?: () => void;
  onNavigateToPermisos?: () => void;
}

export const AdminUsuariosSection: React.FC<AdminUsuariosSectionProps> = ({
  users,
  roles,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onNavigateToRoles,
  onNavigateToPermisos
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Usuario | null>(null);

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [telefono, setTelefono] = useState('');
  const [selectedRole, setSelectedRole] = useState('ADMIN');
  const [activo, setActivo] = useState(true);

  const filteredUsers = users.filter((u) => {
    const matchesRole = filterRole === 'all' ? true : u.rol_codigo === filterRole;
    const q = search.toLowerCase();
    const name = u.nombre.toLowerCase();
    const mail = u.email.toLowerCase();
    return matchesRole && (name.includes(q) || mail.includes(q));
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedUsers,
  } = useAdminPagination(filteredUsers, 15, [search, filterRole]);

  const handleOpenCreate = () => {
    setEditingUser(null);
    setNombre('');
    setEmail('');
    setPassword('');
    setTelefono('');
    setSelectedRole(roles[0]?.codigo || 'ADMIN');
    setActivo(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: Usuario) => {
    setEditingUser(user);
    setNombre(user.nombre);
    setEmail(user.email);
    setPassword('');
    setTelefono(user.telefono || '');
    setSelectedRole(user.rol_codigo || roles[0]?.codigo || 'ADMIN');
    setActivo(user.activo);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !email.trim()) {
      addToast('Error', 'Nombre y correo electrónico son requeridos.', 'error');
      return;
    }
    if (!editingUser && password.trim().length < 8) {
      addToast('Error', 'La contraseña debe tener al menos 8 caracteres.', 'error');
      return;
    }

    const roleObj = roles.find((r) => r.codigo === selectedRole);
    const payload = {
      nombre: nombre.trim(),
      email: email.trim(),
      telefono: telefono.trim() || undefined,
      rol_id: roleObj?.id || 1,
      rol_codigo: selectedRole,
      rol_nombre: roleObj?.nombre || 'Administrador',
      activo
    };

    if (editingUser) {
      onUpdateUser(editingUser.id, payload);
    } else {
      onAddUser({
        ...payload,
        password_hash: password.trim(),
        created_at: new Date().toISOString()
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Filter, Search & Actions Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar usuario por nombre o correo..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#FF2D1A] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none bg-white text-slate-700 font-medium"
          >
            <option value="all">Todos los Roles</option>
            {roles.map((r) => (
              <option key={r.codigo} value={r.codigo}>
                {r.nombre}
              </option>
            ))}
          </select>

          {onNavigateToRoles && (
            <button
              type="button"
              onClick={onNavigateToRoles}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-3.5 py-2 rounded-xl transition-all cursor-pointer"
            >
              <span>Ver Roles</span>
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

          <button
            type="button"
            onClick={handleOpenCreate}
            className="bg-[#09090B] hover:bg-black text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Usuario</span>
          </button>
        </div>
      </div>

      {/* Table: usuarios */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">Nombre</th>
                <th className="py-3.5 px-3">Correo Electrónico</th>
                <th className="py-3.5 px-3">Teléfono</th>
                <th className="py-3.5 px-3">Rol Asignado</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-3 text-center">Fecha Registro</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-extrabold text-slate-900 block text-xs">{u.nombre}</span>
                  </td>

                  <td className="py-3.5 px-3 text-xs text-slate-600">
                    {u.email}
                  </td>

                  <td className="py-3.5 px-3 text-xs text-slate-500">
                    {u.telefono || '—'}
                  </td>

                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center gap-1 font-bold text-xs px-2.5 py-0.5 rounded-full border ${
                        u.rol_codigo === 'ADMIN'
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}
                    >
                      <Shield className="w-3 h-3" />
                      {u.rol_nombre || 'Administrador'}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-center">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        u.activo
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-center text-slate-400 text-xs">
                    {u.created_at ? new Date(u.created_at).toLocaleDateString() : '2026-01-15'}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(u)}
                        className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="Editar Usuario"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`¿Eliminar usuario ${u.nombre}?`)) {
                            onDeleteUser(u.id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Eliminar Usuario"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
          itemLabel="usuarios"
        />
      </div>

      {/* Modal Crear / Editar */}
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
                  <h3 className="text-base font-black">
                    {editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
                  </h3>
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
                    Nombre y Apellidos <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. David Hurtado"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Correo Electrónico <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    disabled={!!editingUser}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="usuario@datacomp.pe"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF2D1A] disabled:opacity-60"
                  />
                </div>

                {!editingUser && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Contraseña Inicial <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mínimo 8 caracteres"
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Teléfono
                    </label>
                    <input
                      type="text"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="987 654 321"
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Rol Asignado
                    </label>
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                    >
                      {roles.map((r) => (
                        <option key={r.codigo} value={r.codigo}>
                          {r.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Estado
                  </label>
                  <ToggleSwitch
                    checked={activo}
                    onChange={setActivo}
                    label="Usuario activo"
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
