import React, { useState } from 'react';
import { Category, CategoryId } from '@/shared/types';
import {
  FolderTree,
  Plus,
  Edit2,
  Trash2,
  X,
  Save,
  Search,
  Image as ImageIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ToggleSwitch, AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminCategoriasSectionProps {
  categories: Category[];
  onAddCategory: (category: Category) => void;
  onUpdateCategory: (id: CategoryId | string | number, updates: Partial<Category>) => void;
  onDeleteCategory?: (id: CategoryId | string | number) => void;
  onNavigateToSubcategorias?: () => void;
}

export const AdminCategoriasSection: React.FC<AdminCategoriasSectionProps> = ({
  categories,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory
}) => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');
  const [activo, setActivo] = useState(true);

  const filteredCategories = categories.filter((c) => {
    const q = search.toLowerCase();
    const nameMatch = c.name.toLowerCase().includes(q);
    const descMatch = (c.description || '').toLowerCase().includes(q);
    return nameMatch || descMatch;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedCategories,
  } = useAdminPagination(filteredCategories, 15, [search]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setName('');
    setDescription('');
    setImagenUrl('');
    setActivo(true);
    setIsModalOpen(true);
  };

  const openEditModal = (c: Category) => {
    setEditingCategory(c);
    setName(c.name);
    setDescription(c.description || '');
    setImagenUrl(c.imagen_url || '');
    setActivo(c.activo !== false);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingCategory) {
      onUpdateCategory(editingCategory.id, {
        name: name.trim(),
        nombre: name.trim(),
        description: description.trim(),
        descripcion: description.trim(),
        imagen_url: imagenUrl.trim() || null,
        activo
      });
    } else {
      onAddCategory({
        id: 'new' as any,
        name: name.trim(),
        nombre: name.trim(),
        description: description.trim(),
        descripcion: description.trim(),
        imagen_url: imagenUrl.trim() || null,
        iconName: 'Package',
        itemCount: 0,
        activo
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Search Bar & Create Action */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar categoría..."
            className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FF3B1E]"
          />
        </div>

        <button
          onClick={openCreateModal}
          className="bg-[#FF3B1E] hover:bg-[#d92d13] text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Categoría</span>
        </button>
      </div>

      {/* Table: Concise column names */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">Categoría</th>
                <th className="py-3.5 px-3">Descripción</th>
                <th className="py-3.5 px-3">Imagen URL</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedCategories.map((cat) => (
                <tr key={cat.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      {cat.imagen_url ? (
                        <img
                          src={cat.imagen_url}
                          alt={cat.name}
                          className="w-9 h-9 rounded-full object-cover object-center border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-700 shrink-0">
                          <FolderTree className="w-4 h-4 text-[#FF3B1E]" />
                        </div>
                      )}
                      <span className="font-extrabold text-slate-900 text-xs">{cat.name}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-3 text-slate-500 text-xs max-w-xs truncate">
                    {cat.description || '—'}
                  </td>

                  <td className="py-3.5 px-3 text-slate-400 text-xs max-w-[220px] truncate">
                    {cat.imagen_url ? (
                      <a
                        href={cat.imagen_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline truncate block"
                      >
                        {cat.imagen_url}
                      </a>
                    ) : (
                      '—'
                    )}
                  </td>

                  <td className="py-3.5 px-3 text-center">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        cat.activo !== false
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {cat.activo !== false ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(cat)}
                        className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer"
                        title="Editar"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {onDeleteCategory && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`¿Desactivar la categoría ${cat.name}?`)) {
                              onDeleteCategory(cat.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Desactivar"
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
          itemLabel="categorías"
        />
      </div>

      {/* Modal */}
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
                  {editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 text-white/70 hover:text-white rounded-full hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nombre <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Laptops"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Imagen URL
                  </label>
                  <div className="flex items-center gap-3">
                    {imagenUrl ? (
                      <img
                        src={imagenUrl}
                        alt="Vista previa"
                        className="w-11 h-11 rounded-full object-cover object-center border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    )}
                    <input
                      type="url"
                      value={imagenUrl}
                      onChange={(e) => setImagenUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Descripción
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Descripción comercial..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                  />
                </div>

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
                    <span>{editingCategory ? 'Guardar Cambios' : 'Guardar'}</span>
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
