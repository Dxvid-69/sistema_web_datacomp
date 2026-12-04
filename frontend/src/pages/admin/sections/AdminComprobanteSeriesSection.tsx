import React, { useState } from 'react';
import { ComprobanteSerie, ComprobanteSerieTipo } from '@/shared/types';
import {
  FileText,
  Search,
  Plus,
  Edit2,
  Save,
  X
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import { ToggleSwitch, AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminComprobanteSeriesSectionProps {
  series: ComprobanteSerie[];
  onAddSerie: (serie: Omit<ComprobanteSerie, 'id'>) => void;
  onUpdateSerie: (id: string | number, updates: Partial<ComprobanteSerie>) => void;
  onNavigateToComprobantes?: () => void;
}

export const AdminComprobanteSeriesSection: React.FC<AdminComprobanteSeriesSectionProps> = ({
  series,
  onAddSerie,
  onUpdateSerie,
  onNavigateToComprobantes
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [filterTipo, setFilterTipo] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSerie, setEditingSerie] = useState<ComprobanteSerie | null>(null);

  const [tipo, setTipo] = useState<ComprobanteSerieTipo>('FACTURA');
  const [serieCodigo, setSerieCodigo] = useState('');
  const [siguienteNumero, setSiguienteNumero] = useState<number>(1);
  const [activo, setActivo] = useState(true);

  const filteredSeries = series.filter((s) => {
    const matchesTipo = filterTipo === 'all' ? true : s.tipo === filterTipo;
    const q = search.toLowerCase();
    const matchesSearch =
      s.serie.toLowerCase().includes(q) || s.tipo.toLowerCase().includes(q);
    return matchesTipo && matchesSearch;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedSeries,
  } = useAdminPagination(filteredSeries, 15, [search, filterTipo]);

  const handleOpenCreate = () => {
    setEditingSerie(null);
    setTipo('FACTURA');
    setSerieCodigo('');
    setSiguienteNumero(1);
    setActivo(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (s: ComprobanteSerie) => {
    setEditingSerie(s);
    setTipo(s.tipo);
    setSerieCodigo(s.serie);
    setSiguienteNumero(s.siguiente_numero);
    setActivo(s.activo);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serieCodigo.trim()) {
      addToast('Error', 'El código de la serie (ej. F001) es obligatorio.', 'error');
      return;
    }

    const payload = {
      tipo,
      serie: serieCodigo.trim().toUpperCase(),
      siguiente_numero: Number(siguienteNumero),
      activo
    };

    if (editingSerie) {
      onUpdateSerie(editingSerie.id, payload);
      addToast('Serie Actualizada', `Se actualizó la serie ${payload.serie}.`, 'success');
    } else {
      onAddSerie(payload);
      addToast('Serie Creada', `Se creó la serie ${payload.serie}.`, 'success');
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Filter, Search & Actions Bar */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código de serie (ej. F001, B001)..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#FF2D1A] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={filterTipo}
            onChange={(e) => setFilterTipo(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none bg-slate-50 text-slate-700 font-bold cursor-pointer"
          >
            <option value="all">Todos los Tipos</option>
            <option value="FACTURA">Facturas</option>
            <option value="BOLETA">Boletas</option>
            <option value="NOTA_VENTA">Notas de Venta</option>
          </select>

          {onNavigateToComprobantes && (
            <button
              type="button"
              onClick={onNavigateToComprobantes}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <FileText className="w-4 h-4 text-slate-600" />
              <span>Ver Comprobantes</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleOpenCreate}
            className="bg-[#09090B] hover:bg-black text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Serie</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">Serie</th>
                <th className="py-3.5 px-3">Tipo de Comprobante</th>
                <th className="py-3.5 px-3 text-center">Siguiente Número</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedSeries.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-xs text-slate-900">
                    {s.serie}
                  </td>

                  <td className="py-3.5 px-3 font-bold text-slate-800">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        s.tipo === 'FACTURA'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : s.tipo === 'BOLETA'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {s.tipo}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-center font-bold text-slate-900 text-xs tabular-nums">
                    {String(s.siguiente_numero).padStart(8, '0')}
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
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(s)}
                      className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      title="Editar Serie"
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
          itemLabel="series"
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
                    {editingSerie ? 'Editar Serie' : 'Nueva Serie'}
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
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tipo de Comprobante
                  </label>
                  <select
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value as ComprobanteSerieTipo)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  >
                    <option value="FACTURA">Factura (RUC)</option>
                    <option value="BOLETA">Boleta de Venta</option>
                    <option value="NOTA_VENTA">Nota de Venta</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Serie
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={serieCodigo}
                    onChange={(e) => setSerieCodigo(e.target.value.toUpperCase())}
                    placeholder="Ej. F001, B001, NV01"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Siguiente Número
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={siguienteNumero}
                    onChange={(e) => setSiguienteNumero(parseInt(e.target.value) || 1)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  />
                </div>

                <div className="pt-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Estado
                  </label>
                  <ToggleSwitch
                    checked={activo}
                    onChange={setActivo}
                    label="Serie activa para emisión"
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
                    className="px-5 py-2 text-xs font-bold text-white bg-[#09090B] hover:bg-black rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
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
