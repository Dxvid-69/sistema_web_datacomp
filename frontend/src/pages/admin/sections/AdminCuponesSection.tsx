import React, { useState } from 'react';
import { Cupon } from '@/shared/types';
import {
  Ticket,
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

interface AdminCuponesSectionProps {
  coupons: Cupon[];
  onAddCoupon: (coupon: Omit<Cupon, 'id'>) => void;
  onUpdateCoupon: (id: string | number, updates: Partial<Cupon>) => void;
  onDeleteCoupon?: (id: string | number) => void;
  onNavigateToPromociones?: () => void;
}

export const AdminCuponesSection: React.FC<AdminCuponesSectionProps> = ({
  coupons,
  onAddCoupon,
  onUpdateCoupon,
  onDeleteCoupon,
  onNavigateToPromociones
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [filterActivo, setFilterActivo] = useState<'all' | 'active' | 'inactive'>('all');

  // Modal Crear / Editar
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Cupon | null>(null);
  const [codigo, setCodigo] = useState('');
  const [descuentoPorcentaje, setDescuentoPorcentaje] = useState<number>(10);
  const [minimoCompra, setMinimoCompra] = useState<number>(0);
  const [usoMaximo, setUsoMaximo] = useState<number | undefined>(undefined);
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [activo, setActivo] = useState(true);

  const filteredCoupons = coupons.filter((c) => {
    const matchesActivo =
      filterActivo === 'all' ? true : filterActivo === 'active' ? c.activo : !c.activo;
    const q = search.toLowerCase();
    const codeMatch = c.codigo.toLowerCase().includes(q);
    return matchesActivo && codeMatch;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedCoupons,
  } = useAdminPagination(filteredCoupons, 15, [search, filterActivo]);

  const handleOpenCreate = () => {
    setEditingCoupon(null);
    setCodigo('');
    setDescuentoPorcentaje(10);
    setMinimoCompra(0);
    setUsoMaximo(undefined);
    setFechaInicio(new Date().toISOString().slice(0, 10));
    setFechaFin('');
    setActivo(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (coupon: Cupon) => {
    setEditingCoupon(coupon);
    setCodigo(coupon.codigo);
    setDescuentoPorcentaje(coupon.descuento_porcentaje || coupon.valor || 10);
    setMinimoCompra(coupon.minimo_compra || 0);
    setUsoMaximo(coupon.uso_maximo ?? undefined);
    setFechaInicio(coupon.fecha_inicio ? coupon.fecha_inicio.slice(0, 10) : '');
    setFechaFin(coupon.fecha_fin ? coupon.fecha_fin.slice(0, 10) : '');
    setActivo(coupon.activo);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigo.trim() || descuentoPorcentaje <= 0 || descuentoPorcentaje > 100) {
      addToast('Error', 'El código y un porcentaje entre 1% y 100% son obligatorios.', 'error');
      return;
    }

    const payload = {
      codigo: codigo.trim().toUpperCase(),
      descuento_porcentaje: Number(descuentoPorcentaje),
      tipo: 'PORCENTAJE' as const,
      valor: Number(descuentoPorcentaje),
      minimo_compra: Number(minimoCompra),
      uso_maximo: usoMaximo ? Number(usoMaximo) : undefined,
      fecha_inicio: fechaInicio || undefined,
      fecha_fin: fechaFin || undefined,
      activo
    };

    if (editingCoupon) {
      onUpdateCoupon(editingCoupon.id, payload);
      addToast('Cupón Actualizado', `Cupón ${payload.codigo} guardado con éxito.`, 'success');
    } else {
      onAddCoupon({
        ...payload,
        usos_actuales: 0
      });
      addToast('Cupón Creado', `Cupón ${payload.codigo} registrado con éxito.`, 'success');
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
            placeholder="Buscar por código de cupón..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#FF2D1A] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={filterActivo}
            onChange={(e) => setFilterActivo(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-[#FF2D1A] cursor-pointer"
          >
            <option value="all">Todos los Cupones</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
          </select>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="bg-[#FF2D1A] hover:bg-[#e02614] text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Cupón</span>
          </button>
        </div>
      </div>

      {/* Table: Entidad cupones */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">Código</th>
                <th className="py-3.5 px-3 text-right">Descuento (%)</th>
                <th className="py-3.5 px-3 text-right">Compra Mínima</th>
                <th className="py-3.5 px-3 text-center">Usos / Límite</th>
                <th className="py-3.5 px-3">Vigencia</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedCoupons.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900 text-xs">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-800">
                      <Tag className="w-3.5 h-3.5 text-[#FF2D1A]" />
                      <span>{c.codigo}</span>
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-right font-bold text-slate-900 text-xs tabular-nums">
                    {c.descuento_porcentaje || c.valor || 0}%
                  </td>

                  <td className="py-3.5 px-3 text-right text-slate-600 text-xs tabular-nums">
                    {c.minimo_compra > 0 ? `S/ ${c.minimo_compra.toFixed(2)}` : 'Sin mínimo'}
                  </td>

                  <td className="py-3.5 px-3 text-center text-xs">
                    <span className="font-bold text-slate-900">{c.usos_actuales || 0}</span>
                    <span className="text-slate-400"> / {c.uso_maximo ? c.uso_maximo : '∞'}</span>
                  </td>

                  <td className="py-3.5 px-3 text-slate-500 text-xs">
                    {c.fecha_inicio ? c.fecha_inicio.slice(0, 10) : 'Inmediato'}
                    {c.fecha_fin ? ` al ${c.fecha_fin.slice(0, 10)}` : ' (Sin límite)'}
                  </td>

                  <td className="py-3.5 px-3 text-center">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        c.activo
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {c.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(c)}
                        className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="Editar Cupón"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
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
          itemLabel="cupones"
        />
      </div>

      {/* Modal Crear / Editar Cupón */}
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
                    {editingCoupon ? 'Editar Cupón' : 'Nuevo Cupón'}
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
                    Código del Cupón
                  </label>
                  <input
                    type="text"
                    required
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                    placeholder="Ej. DATACOMP10"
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
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Compra Mínima (S/)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={minimoCompra}
                      onChange={(e) => setMinimoCompra(parseFloat(e.target.value) || 0)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Límite de Usos
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={usoMaximo || ''}
                      onChange={(e) =>
                        setUsoMaximo(e.target.value ? parseInt(e.target.value) : undefined)
                      }
                      placeholder="Ilimitado"
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Fecha Inicio
                    </label>
                    <input
                      type="date"
                      value={fechaInicio}
                      onChange={(e) => setFechaInicio(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Fecha Fin
                    </label>
                    <input
                      type="date"
                      value={fechaFin}
                      onChange={(e) => setFechaFin(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Estado
                  </label>
                  <ToggleSwitch
                    checked={activo}
                    onChange={setActivo}
                    label="Cupón activo"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white bg-[#FF2D1A] hover:bg-[#e02614] rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingCoupon ? 'Guardar Cambios' : 'Guardar'}</span>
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
