import React, { useState } from 'react';
import { ProductoPromocion, Product } from '@/shared/types';
import {
  Sparkles,
  Plus,
  Search,
  Calendar,
  Percent,
  CheckCircle2,
  X,
  Edit2,
  Save,
  Tag
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import { ToggleSwitch, AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminProductoPromocionesSectionProps {
  promotions: ProductoPromocion[];
  products: Product[];
  onAddPromotion: (promo: Omit<ProductoPromocion, 'id'>) => void;
  onUpdatePromotion: (id: string | number, updates: Partial<ProductoPromocion>) => void;
  onNavigateToCupones?: () => void;
}

export const AdminProductoPromocionesSection: React.FC<AdminProductoPromocionesSectionProps> = ({
  promotions,
  products,
  onAddPromotion,
  onUpdatePromotion,
  onNavigateToCupones
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [filterActivo, setFilterActivo] = useState<'all' | 'active' | 'inactive'>('all');

  // Modal Promoción
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<ProductoPromocion | null>(null);

  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || '');
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [descuentoPorcentaje, setDescuentoPorcentaje] = useState<number>(15);
  const [iniciaEn, setIniciaEn] = useState(new Date().toISOString().slice(0, 10));
  const [terminaEn, setTerminaEn] = useState(
    new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
  );
  const [activo, setActivo] = useState(true);

  const filteredPromos = promotions.filter((p) => {
    const matchesActivo =
      filterActivo === 'all' ? true : filterActivo === 'active' ? p.activo : !p.activo;
    const q = search.toLowerCase();
    const nameMatch = p.nombre.toLowerCase().includes(q);
    const prodMatch = (p.producto_nombre || '').toLowerCase();
    return matchesActivo && (nameMatch || prodMatch);
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedPromos,
  } = useAdminPagination(filteredPromos, 15, [search, filterActivo]);

  const handleOpenCreate = () => {
    setEditingPromo(null);
    setSelectedProductId(products[0]?.id || '');
    setNombre('');
    setDescripcion('');
    setDescuentoPorcentaje(15);
    setIniciaEn(new Date().toISOString().slice(0, 10));
    setTerminaEn(new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
    setActivo(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (promo: ProductoPromocion) => {
    setEditingPromo(promo);
    setSelectedProductId(String(promo.producto_id));
    setNombre(promo.nombre);
    setDescripcion(promo.descripcion || '');
    setDescuentoPorcentaje(promo.descuento_porcentaje || promo.valor_descuento || 15);
    setIniciaEn(promo.inicia_en.slice(0, 10));
    setTerminaEn(promo.termina_en.slice(0, 10));
    setActivo(promo.activo);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || descuentoPorcentaje <= 0 || descuentoPorcentaje > 100) {
      addToast('Error', 'Nombre y un porcentaje entre 1% y 100% son requeridos.', 'error');
      return;
    }

    const prod = products.find((p) => String(p.id) === String(selectedProductId));
    const payload = {
      producto_id: selectedProductId,
      producto_nombre: prod?.name || prod?.nombre || 'Hardware',
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || undefined,
      descuento_porcentaje: Number(descuentoPorcentaje),
      tipo_descuento: 'PORCENTAJE' as const,
      valor_descuento: Number(descuentoPorcentaje),
      inicia_en: iniciaEn,
      termina_en: terminaEn,
      activo
    };

    if (editingPromo) {
      onUpdatePromotion(editingPromo.id, payload);
      addToast(
        'Promoción Actualizada',
        `Se guardaron los cambios de ${nombre.trim()}.`,
        'success'
      );
    } else {
      onAddPromotion(payload);
      addToast(
        'Promoción Creada',
        `Se agregó la promoción ${nombre.trim()}.`,
        'success'
      );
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
            placeholder="Buscar por campaña o producto asignado..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#FF2D1A] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={filterActivo}
            onChange={(e) => setFilterActivo(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-[#FF2D1A] cursor-pointer"
          >
            <option value="all">Todas las Promociones</option>
            <option value="active">Activas</option>
            <option value="inactive">Inactivas</option>
          </select>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="bg-[#FF2D1A] hover:bg-[#e02614] text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Promoción</span>
          </button>
        </div>
      </div>

      {/* Table: Entidad producto_promociones */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">Campaña Promocional</th>
                <th className="py-3.5 px-3">Producto Asociado</th>
                <th className="py-3.5 px-3 text-right">Descuento (%)</th>
                <th className="py-3.5 px-3">Vigencia (Inicio - Fin)</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedPromos.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-extrabold text-slate-900 text-xs block">
                      {p.nombre}
                    </span>
                    {p.descripcion && (
                      <span className="text-[11px] text-slate-400 block truncate max-w-xs">
                        {p.descripcion}
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-3 text-slate-700 font-medium max-w-xs truncate">
                    {p.producto_nombre || 'Hardware'}
                  </td>

                  <td className="py-3.5 px-3 text-right font-bold text-slate-900 text-xs tabular-nums">
                    {p.descuento_porcentaje || p.valor_descuento || 0}%
                  </td>

                  <td className="py-3.5 px-3 text-slate-500 text-xs">
                    {p.inicia_en.slice(0, 10)} al {p.termina_en.slice(0, 10)}
                  </td>

                  <td className="py-3.5 px-3 text-center">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        p.activo
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {p.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(p)}
                      className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      title="Editar Promoción"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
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
          itemLabel="promociones"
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
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10"
            >
              <div className="bg-[#09090B] text-white p-5 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black">
                    {editingPromo ? 'Editar Promoción' : 'Nueva Promoción'}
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
                    Producto Asignado
                  </label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  >
                    {products.map((prod) => (
                      <option key={prod.id} value={prod.id}>
                        {prod.name} ({prod.sku})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nombre de la Campaña
                  </label>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Cyber Days Gamer"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Descuento Porcentual (1 - 100%)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={1}
                      max={100}
                      step={0.5}
                      required
                      value={descuentoPorcentaje}
                      onChange={(e) => setDescuentoPorcentaje(parseFloat(e.target.value) || 0)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400">
                      %
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Fecha Inicio
                    </label>
                    <input
                      type="date"
                      required
                      value={iniciaEn}
                      onChange={(e) => setIniciaEn(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Fecha Fin
                    </label>
                    <input
                      type="date"
                      required
                      value={terminaEn}
                      onChange={(e) => setTerminaEn(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Descripción (Opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    placeholder="Detalles de la campaña..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                  />
                </div>

                <div className="pt-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Estado
                  </label>
                  <ToggleSwitch
                    checked={activo}
                    onChange={setActivo}
                    label="Promoción activa"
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
                    <span>{editingPromo ? 'Guardar Cambios' : 'Guardar'}</span>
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
