import React, { useState } from 'react';
import { Especificacion, Product } from '@/shared/types';
import {
  Plus,
  Search,
  Trash2,
  Save,
  X,
  Edit2,
  Cpu,
  Filter,
  Package
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import { ToggleSwitch, AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminProductoEspecificacionesSectionProps {
  especificaciones: Especificacion[];
  onAddEspecificacion: (esp: Omit<Especificacion, 'id'>) => void;
  onUpdateEspecificacion: (id: string | number, updates: Partial<Especificacion>) => void;
  onDeleteEspecificacion: (id: string | number) => void;
  products: Product[];
  onNavigateToProductos?: () => void;
}

export const AdminProductoEspecificacionesSection: React.FC<AdminProductoEspecificacionesSectionProps> = ({
  especificaciones,
  onAddEspecificacion,
  onUpdateEspecificacion,
  onDeleteEspecificacion,
  products
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSpec, setEditingSpec] = useState<Especificacion | null>(null);

  // Form State
  const [formNombre, setFormNombre] = useState('');
  const [formGrupo, setFormGrupo] = useState('Rendimiento');
  const [formDescripcion, setFormDescripcion] = useState('');
  const [formUnidad, setFormUnidad] = useState('');
  const [formActivo, setFormActivo] = useState(true);

  const availableGroups = Array.from(
    new Set(especificaciones.map((e) => e.grupo || 'General').filter(Boolean))
  );

  const filteredSpecs = especificaciones.filter((spec) => {
    const q = search.toLowerCase();
    const nameMatch = spec.nombre.toLowerCase().includes(q);
    const descMatch = (spec.descripcion || '').toLowerCase().includes(q);
    const groupMatch = (spec.grupo || '').toLowerCase().includes(q);
    const matchesSearch = nameMatch || descMatch || groupMatch;
    const matchesGroup =
      selectedGroup === 'all' || (spec.grupo || 'General') === selectedGroup;
    return matchesSearch && matchesGroup;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedSpecs,
  } = useAdminPagination(filteredSpecs, 15, [search, selectedGroup]);

  const getProductUsageCount = (specName: string) => {
    return products.filter((p) => {
      const hasInSpecs = p.specs?.some(
        (s) => s.name.toLowerCase() === specName.toLowerCase()
      );
      const hasInRel = p.especificaciones?.some(
        (e) => (e.nombre || e.name || '').toLowerCase() === specName.toLowerCase()
      );
      return hasInSpecs || hasInRel;
    }).length;
  };

  const handleOpenCreate = () => {
    setEditingSpec(null);
    setFormNombre('');
    setFormGrupo('Rendimiento');
    setFormDescripcion('');
    setFormUnidad('');
    setFormActivo(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (spec: Especificacion) => {
    setEditingSpec(spec);
    setFormNombre(spec.nombre);
    setFormGrupo(spec.grupo || 'General');
    setFormDescripcion(spec.descripcion || '');
    setFormUnidad(spec.unidad || '');
    setFormActivo(spec.activo);
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNombre.trim()) {
      addToast('Error', 'El nombre es obligatorio.', 'error');
      return;
    }
    if (!formDescripcion.trim()) {
      addToast('Error', 'La descripción es obligatoria.', 'error');
      return;
    }

    if (editingSpec) {
      onUpdateEspecificacion(editingSpec.id, {
        nombre: formNombre.trim(),
        grupo: formGrupo.trim() || 'General',
        descripcion: formDescripcion.trim(),
        unidad: formUnidad.trim() || null,
        activo: formActivo,
        updated_at: new Date().toISOString()
      });
      addToast('Especificación Actualizada', 'Cambios guardados con éxito.', 'success');
    } else {
      onAddEspecificacion({
        nombre: formNombre.trim(),
        grupo: formGrupo.trim() || 'General',
        descripcion: formDescripcion.trim(),
        unidad: formUnidad.trim() || null,
        activo: formActivo,
        created_at: new Date().toISOString()
      });
      addToast('Especificación Creada', `"${formNombre.trim()}" agregada con éxito.`, 'success');
    }

    setIsModalOpen(false);
  };

  const handleDelete = (spec: Especificacion) => {
    if (confirm(`¿Eliminar la especificación "${spec.nombre}"?`)) {
      onDeleteEspecificacion(spec.id);
      addToast('Especificación Eliminada', 'Eliminada con éxito.', 'info');
    }
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Search, Filters & Create Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar especificación..."
            className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FF3B1E]"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-[#FF3B1E] cursor-pointer"
            >
              <option value="all">Todos los Grupos</option>
              {availableGroups.map((grp) => (
                <option key={grp} value={grp}>
                  {grp}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleOpenCreate}
            className="bg-[#FF3B1E] hover:bg-[#d92d13] text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Especificación</span>
          </button>
        </div>
      </div>

      {/* Specifications Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 text-slate-500 font-bold border-b border-slate-200/80">
              <tr>
                <th className="py-3.5 px-4">Especificación</th>
                <th className="py-3.5 px-4">Grupo</th>
                <th className="py-3.5 px-4">Descripción</th>
                <th className="py-3.5 px-4">Unidad</th>
                <th className="py-3.5 px-4 text-center">Productos</th>
                <th className="py-3.5 px-4 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedSpecs.map((spec) => {
                const usageCount =
                  typeof spec.productCount === 'number'
                    ? spec.productCount
                    : getProductUsageCount(spec.nombre);
                return (
                  <tr
                    key={spec.id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-bold text-slate-900 text-xs">
                      {spec.nombre}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10.5px] font-semibold bg-slate-100 text-slate-700">
                        {spec.grupo || 'General'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 max-w-xs sm:max-w-md">
                      <p className="text-slate-700 text-xs leading-relaxed">
                        {spec.descripcion}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 text-xs font-semibold text-slate-700">
                      {spec.unidad || '—'}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                        <Package className="w-3 h-3 text-slate-500" />
                        <span>{usageCount}</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          spec.activo
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {spec.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(spec)}
                          className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Editar"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(spec)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Eliminar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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
          itemLabel="especificaciones"
        />
      </div>

      {/* CREATE / EDIT MODAL */}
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
              className="relative z-10 bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <h3 className="text-base font-black text-slate-900">
                  {editingSpec ? 'Editar Especificación' : 'Nueva Especificación'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nombre <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formNombre}
                    onChange={(e) => setFormNombre(e.target.value)}
                    placeholder="Ej. Procesador, Memoria RAM..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Grupo <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formGrupo}
                      onChange={(e) => setFormGrupo(e.target.value)}
                      placeholder="Ej. Rendimiento..."
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Unidad
                    </label>
                    <input
                      type="text"
                      value={formUnidad}
                      onChange={(e) => setFormUnidad(e.target.value)}
                      placeholder="Ej. GB, GHz, W..."
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Descripción <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={formDescripcion}
                    onChange={(e) => setFormDescripcion(e.target.value)}
                    placeholder="Breve descripción del propósito de este campo..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Estado
                  </label>
                  <ToggleSwitch checked={formActivo} onChange={setFormActivo} />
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
                    <span>{editingSpec ? 'Guardar Cambios' : 'Guardar'}</span>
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
