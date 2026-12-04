import React, { useState } from 'react';
import { Subcategoria, Category } from '@/shared/types';
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  Save,
  X,
  Filter
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import { ToggleSwitch, AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminSubcategoriasSectionProps {
  subcategories: Subcategoria[];
  categories: Category[];
  onAddSubcategoria: (subcat: Omit<Subcategoria, 'id'>) => void;
  onUpdateSubcategoria: (id: string | number, updates: Partial<Subcategoria>) => void;
  onDeleteSubcategoria?: (id: string | number) => void;
  onNavigateToCategorias?: () => void;
}

export const AdminSubcategoriasSection: React.FC<AdminSubcategoriasSectionProps> = ({
  subcategories,
  categories,
  onAddSubcategoria,
  onUpdateSubcategoria,
  onDeleteSubcategoria
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubcat, setEditingSubcat] = useState<Subcategoria | null>(null);

  const [nombre, setNombre] = useState('');
  const [categoriaId, setCategoriaId] = useState<string>(String(categories[0]?.id || ''));
  const [descripcion, setDescripcion] = useState('');
  const [activo, setActivo] = useState(true);

  const filteredSubcats = subcategories.filter((s) => {
    const matchesCat = filterCat === 'all' ? true : String(s.categoria_id) === filterCat;
    const q = search.toLowerCase();
    const matchesSearch =
      s.nombre.toLowerCase().includes(q) ||
      (s.descripcion || '').toLowerCase().includes(q) ||
      (s.categoria_nombre || '').toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedSubcats,
  } = useAdminPagination(filteredSubcats, 15, [search, filterCat]);

  const handleOpenCreate = () => {
    setEditingSubcat(null);
    setNombre('');
    setCategoriaId(String(categories[0]?.id || ''));
    setDescripcion('');
    setActivo(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (s: Subcategoria) => {
    setEditingSubcat(s);
    setNombre(s.nombre);
    setCategoriaId(String(s.categoria_id));
    setDescripcion(s.descripcion || '');
    setActivo(s.activo);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;

    const catObj = categories.find((c) => String(c.id) === categoriaId);
    const payload = {
      categoria_id: categoriaId,
      categoria_nombre: catObj?.name || 'Categoría',
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || undefined,
      activo
    };

    if (editingSubcat) {
      onUpdateSubcategoria(editingSubcat.id, payload);
    } else {
      onAddSubcategoria(payload);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Filter, Search & Create Action */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar subcategoría..."
            className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FF3B1E]"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#FF3B1E]"
            >
              <option value="all">Todas las Categorías</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleOpenCreate}
            className="bg-[#FF3B1E] hover:bg-[#d92d13] text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Subcategoría</span>
          </button>
        </div>
      </div>

      {/* Table: Concise column names */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">Nombre</th>
                <th className="py-3.5 px-3">Categoría</th>
                <th className="py-3.5 px-3">Descripción</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedSubcats.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900 text-xs">
                    {s.nombre}
                  </td>

                  <td className="py-3.5 px-3">
                    <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 font-semibold text-xs">
                      {s.categoria_nombre || `Cat #${s.categoria_id}`}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-slate-500 text-xs max-w-xs truncate">
                    {s.descripcion || '—'}
                  </td>

                  <td className="py-3.5 px-3 text-center">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        s.activo
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {s.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(s)}
                        className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer"
                        title="Editar"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {onDeleteSubcategoria && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`¿Eliminar la subcategoría ${s.nombre}?`)) {
                              onDeleteSubcategoria(s.id);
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
              ))}
            </tbody>
          </table>
        </div>
        <AdminPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={setCurrentPage}
          itemLabel="subcategorías"
        />
      </div>

      {/* Modal: Clean and punctual */}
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
                <h3 className="text-base font-black">
                  {editingSubcat ? 'Editar Subcategoría' : 'Nueva Subcategoría'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 text-white/70 hover:text-white rounded-full hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Categoría <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={categoriaId}
                    onChange={(e) => setCategoriaId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nombre <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Laptops Gamer"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Descripción
                  </label>
                  <textarea
                    rows={2}
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    placeholder="Descripción de la línea..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                  />
                </div>

                {/* Active Switch */}
                <div className="pt-1">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Estado
                  </label>
                  <ToggleSwitch checked={activo} onChange={setActivo} />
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
                    <span>{editingSubcat ? 'Guardar Cambios' : 'Guardar'}</span>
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
