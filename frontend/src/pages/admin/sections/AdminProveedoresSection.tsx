import React, { useState } from 'react';
import { Proveedor } from '@/shared/types';
import {
  Building2,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Save,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import { ToggleSwitch, AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminProveedoresSectionProps {
  proveedores: Proveedor[];
  onAddProveedor: (prov: Omit<Proveedor, 'id'>) => void;
  onUpdateProveedor: (id: string | number, updates: Partial<Proveedor>) => void;
  onDeleteProveedor?: (id: string | number) => void;
  onNavigateToCompras?: () => void;
}

export const AdminProveedoresSection: React.FC<AdminProveedoresSectionProps> = ({
  proveedores,
  onAddProveedor,
  onUpdateProveedor,
  onDeleteProveedor,
  onNavigateToCompras
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [filterActivo, setFilterActivo] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProveedor, setEditingProveedor] = useState<Proveedor | null>(null);

  // Form states matching ecommerce_datacomp_final_v7.sql
  const [nombre, setNombre] = useState('');
  const [razonSocial, setRazonSocial] = useState('');
  const [ruc, setRuc] = useState('');
  const [contactoNombre, setContactoNombre] = useState('');
  const [contactoTelefono, setContactoTelefono] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [direccion, setDireccion] = useState('');
  const [activo, setActivo] = useState(true);

  const filteredProveedores = proveedores.filter((p) => {
    const q = search.toLowerCase();
    const nameMatch = p.nombre.toLowerCase().includes(q);
    const razonMatch = (p.razon_social || '').toLowerCase().includes(q);
    const rucMatch = (p.ruc || '').includes(q);
    const contactMatch = (p.contacto_nombre || p.contacto || '').toLowerCase().includes(q);
    const emailMatch = (p.email || '').toLowerCase().includes(q);
    const matchesSearch = nameMatch || razonMatch || rucMatch || contactMatch || emailMatch;

    const matchesStatus =
      filterActivo === 'all'
        ? true
        : filterActivo === 'active'
        ? p.activo
        : !p.activo;

    return matchesSearch && matchesStatus;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedProveedores,
  } = useAdminPagination(filteredProveedores, 15, [search, filterActivo]);

  const handleOpenCreate = () => {
    setEditingProveedor(null);
    setNombre('');
    setRazonSocial('');
    setRuc('');
    setContactoNombre('');
    setContactoTelefono('');
    setTelefono('');
    setEmail('');
    setDireccion('');
    setActivo(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Proveedor) => {
    setEditingProveedor(p);
    setNombre(p.nombre);
    setRazonSocial(p.razon_social || '');
    setRuc(p.ruc || '');
    setContactoNombre(p.contacto_nombre || p.contacto || '');
    setContactoTelefono(p.contacto_telefono || '');
    setTelefono(p.telefono || '');
    setEmail(p.email || '');
    setDireccion(p.direccion || '');
    setActivo(p.activo);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      addToast('Error', 'El nombre comercial o razón social es obligatorio.', 'error');
      return;
    }

    const payload = {
      nombre: nombre.trim(),
      razon_social: razonSocial.trim() || undefined,
      ruc: ruc.trim() || undefined,
      contacto_nombre: contactoNombre.trim() || undefined,
      contacto_telefono: contactoTelefono.trim() || undefined,
      contacto: contactoNombre.trim() || undefined,
      telefono: telefono.trim() || undefined,
      email: email.trim() || undefined,
      direccion: direccion.trim() || undefined,
      activo
    };

    if (editingProveedor) {
      onUpdateProveedor(editingProveedor.id, payload);
      addToast('Proveedor Actualizado', `"${nombre}" fue actualizado con éxito.`, 'success');
    } else {
      onAddProveedor(payload);
      addToast('Proveedor Registrado', `"${nombre}" ha sido creado con éxito.`, 'success');
    }

    setIsModalOpen(false);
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
            placeholder="Buscar por razón social, RUC o contacto..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={filterActivo}
            onChange={(e) => setFilterActivo(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none bg-slate-50 text-slate-700 focus:border-[#FF3B1E]"
          >
            <option value="all">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
          </select>

          <button
            onClick={handleOpenCreate}
            className="bg-[#FF3B1E] hover:bg-[#d92d13] text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Proveedor</span>
          </button>
        </div>
      </div>

      {/* Table: proveedores (No # index column, uniform text-xs sizing) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-semibold">
              <tr>
                <th className="py-3.5 px-4">Proveedor</th>
                <th className="py-3.5 px-3">RUC</th>
                <th className="py-3.5 px-3">Contacto</th>
                <th className="py-3.5 px-3">Teléfono</th>
                <th className="py-3.5 px-3">Correo Electrónico</th>
                <th className="py-3.5 px-3">Dirección</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredProveedores.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-xs text-slate-400">
                    No se encontraron proveedores registrados
                  </td>
                </tr>
              ) : (
                paginatedProveedores.map((prov) => (
                  <tr key={prov.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-700 shrink-0">
                          <Building2 className="w-4 h-4 text-[#FF3B1E]" />
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 text-xs block">
                            {prov.nombre}
                          </span>
                          {prov.razon_social && (
                            <span className="text-xs text-slate-400 block truncate max-w-xs">
                              {prov.razon_social}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 font-semibold text-slate-700 text-xs">
                      {prov.ruc || '—'}
                    </td>

                    <td className="py-3.5 px-3 text-slate-700 text-xs">
                      <span className="block font-medium">{prov.contacto_nombre || prov.contacto || '—'}</span>
                      {prov.contacto_telefono && (
                        <span className="text-xs text-slate-400 block">{prov.contacto_telefono}</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-slate-600 text-xs">
                      {prov.telefono || '—'}
                    </td>

                    <td className="py-3.5 px-3 text-slate-600 text-xs">
                      {prov.email || '—'}
                    </td>

                    <td className="py-3.5 px-3 text-slate-500 text-xs max-w-xs truncate">
                      {prov.direccion || '—'}
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          prov.activo
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {prov.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(prov)}
                          className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Editar"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {onDeleteProveedor && (
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`¿Eliminar al proveedor "${prov.nombre}"?`)) {
                                onDeleteProveedor(prov.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
          itemLabel="proveedores"
        />
      </div>

      {/* Modal: Crear / Editar Proveedor */}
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
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10"
            >
              <div className="bg-[#09090B] text-white p-5 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black">
                    {editingProveedor ? 'Editar Proveedor' : 'Nuevo Proveedor'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 text-white/70 hover:text-white rounded-full hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nombre Comercial <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej. Deltron Perú"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Razón Social
                    </label>
                    <input
                      type="text"
                      value={razonSocial}
                      onChange={(e) => setRazonSocial(e.target.value)}
                      placeholder="GRUPO DELTRON S.A."
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      RUC (11 dígitos)
                    </label>
                    <input
                      type="text"
                      maxLength={11}
                      value={ruc}
                      onChange={(e) => setRuc(e.target.value.replace(/\D/g, ''))}
                      placeholder="20100123456"
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Contacto
                    </label>
                    <input
                      type="text"
                      value={contactoNombre}
                      onChange={(e) => setContactoNombre(e.target.value)}
                      placeholder="Carlos Mendoza"
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Teléfono Contacto
                    </label>
                    <input
                      type="text"
                      value={contactoTelefono}
                      onChange={(e) => setContactoTelefono(e.target.value)}
                      placeholder="984512341"
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Teléfono Central
                    </label>
                    <input
                      type="text"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="+51 1 415-0100"
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ventas@proveedor.pe"
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Dirección Fiscal
                  </label>
                  <input
                    type="text"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    placeholder="Av. Nicolás Arriola 314, La Victoria, Lima"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                  />
                </div>

                {/* Estado con ToggleSwitch */}
                <div className="pt-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Estado
                  </label>
                  <ToggleSwitch
                    checked={activo}
                    onChange={setActivo}
                    label={activo ? 'Proveedor activo' : 'Proveedor inactivo'}
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white bg-[#FF3B1E] hover:bg-[#d92d13] rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingProveedor ? 'Guardar Cambios' : 'Registrar'}</span>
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

