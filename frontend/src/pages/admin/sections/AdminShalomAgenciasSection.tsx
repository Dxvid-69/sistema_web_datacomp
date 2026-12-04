import React, { useState } from 'react';
import { ShalomAgencia } from '@/shared/types';
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  Save,
  X,
  Truck,
  MapPin,
  Clock,
  Phone,
  Building
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import { ToggleSwitch, AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminShalomAgenciasSectionProps {
  agencias?: ShalomAgencia[];
  shalomAgencias?: ShalomAgencia[];
  onAddShalomAgencia: (agencia: Omit<ShalomAgencia, 'id'>) => void;
  onUpdateShalomAgencia: (id: string | number, updates: Partial<ShalomAgencia>) => void;
  onDeleteShalomAgencia?: (id: string | number) => void;
}

export const AdminShalomAgenciasSection: React.FC<AdminShalomAgenciasSectionProps> = ({
  agencias,
  shalomAgencias,
  onAddShalomAgencia,
  onUpdateShalomAgencia,
  onDeleteShalomAgencia
}) => {
  const agenciasList = agencias || shalomAgencias || [];
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [filterDep, setFilterDep] = useState<string>('all');
  const [filterActivo, setFilterActivo] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAgencia, setEditingAgencia] = useState<ShalomAgencia | null>(null);

  // Form states
  const [codigoExterno, setCodigoExterno] = useState('SH-101');
  const [nombre, setNombre] = useState('');
  const [departamento, setDepartamento] = useState('Lima');
  const [provincia, setProvincia] = useState('Lima');
  const [distrito, setDistrito] = useState('La Victoria');
  const [direccion, setDireccion] = useState('');
  const [telefono, setTelefono] = useState('01 500-7878');
  const [horario, setHorario] = useState('Lun - Sáb 08:00 - 18:00');
  const [activo, setActivo] = useState(true);

  // Departments list for filter
  const departments = Array.from(
    new Set(agenciasList.map((a) => a.departamento).filter(Boolean))
  ).sort();

  const filteredAgencias = agenciasList.filter((a) => {
    const matchesDep = filterDep === 'all' || a.departamento === filterDep;
    const matchesActivo =
      filterActivo === 'all' ? true : filterActivo === 'active' ? a.activo : !a.activo;
    const q = search.toLowerCase();
    const name = a.nombre.toLowerCase();
    const cod = (a.codigo_externo || '').toLowerCase();
    const dir = a.direccion.toLowerCase();
    const dist = (a.distrito || '').toLowerCase();
    const matchesSearch =
      name.includes(q) || cod.includes(q) || dir.includes(q) || dist.includes(q);
    return matchesDep && matchesActivo && matchesSearch;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedAgencias,
  } = useAdminPagination(filteredAgencias, 15, [search, filterDep, filterActivo]);

  const handleOpenCreate = () => {
    setEditingAgencia(null);
    setCodigoExterno('SH-' + Math.floor(100 + Math.random() * 900));
    setNombre('');
    setDepartamento('Lima');
    setProvincia('Lima');
    setDistrito('La Victoria');
    setDireccion('');
    setTelefono('01 500-7878');
    setHorario('Lun - Sáb 08:00 - 18:00');
    setActivo(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (ag: ShalomAgencia) => {
    setEditingAgencia(ag);
    setCodigoExterno(ag.codigo_externo || '');
    setNombre(ag.nombre);
    setDepartamento(ag.departamento);
    setProvincia(ag.provincia || '');
    setDistrito(ag.distrito || '');
    setDireccion(ag.direccion);
    setTelefono(ag.telefono || '');
    setHorario(ag.horario || '');
    setActivo(ag.activo);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !codigoExterno.trim()) {
      addToast('Error', 'Código y nombre son campos obligatorios.', 'error');
      return;
    }

    const payload: Omit<ShalomAgencia, 'id'> = {
      codigo_externo: codigoExterno.trim(),
      nombre: nombre.trim(),
      departamento: departamento.trim(),
      provincia: provincia.trim() || undefined,
      distrito: distrito.trim() || undefined,
      direccion: direccion.trim(),
      telefono: telefono.trim() || undefined,
      horario: horario.trim() || undefined,
      activo,
      actualizado_en: new Date().toISOString()
    };

    if (editingAgencia) {
      onUpdateShalomAgencia(editingAgencia.id, payload);
    } else {
      onAddShalomAgencia(payload);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Filter toolbar & Create Action */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código, agencia o distrito..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#FF2D1A] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {departments.length > 0 && (
            <select
              value={filterDep}
              onChange={(e) => setFilterDep(e.target.value)}
              className="text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none cursor-pointer"
            >
              <option value="all">Todos los Departamentos</option>
              {departments.map((dep) => (
                <option key={dep} value={dep}>
                  {dep}
                </option>
              ))}
            </select>
          )}

          <select
            value={filterActivo}
            onChange={(e) => setFilterActivo(e.target.value as any)}
            className="text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none cursor-pointer text-slate-700"
          >
            <option value="all">Todos los Estados</option>
            <option value="active">Activas</option>
            <option value="inactive">Inactivas</option>
          </select>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="bg-[#09090B] hover:bg-black text-white font-bold text-xs px-4 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Agencia</span>
          </button>
        </div>
      </div>

      {/* Agencias Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 text-slate-500 font-bold border-b border-slate-200/80">
              <tr>
                <th className="py-3.5 px-4">Agencia</th>
                <th className="py-3.5 px-3">Código</th>
                <th className="py-3.5 px-3">Ubicación</th>
                <th className="py-3.5 px-3">Dirección</th>
                <th className="py-3.5 px-3">Teléfono</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedAgencias.map((ag) => (
                <tr key={ag.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-red-50 text-[#FF2D1A] flex items-center justify-center shrink-0">
                        <Truck className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-slate-900 block">{ag.nombre}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-3 text-xs font-bold text-slate-700">
                    {ag.codigo_externo || '—'}
                  </td>

                  <td className="py-3.5 px-3 text-slate-700 text-xs">
                    <span className="font-semibold block">{ag.distrito || ag.provincia}</span>
                    <span className="text-xs text-slate-400">
                      {ag.departamento}{ag.provincia ? `, ${ag.provincia}` : ''}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-slate-600 max-w-xs text-xs">
                    <span className="block truncate text-slate-800">{ag.direccion}</span>
                  </td>

                  <td className="py-3.5 px-3 text-slate-600 text-xs">
                    {ag.telefono || '—'}
                  </td>

                  <td className="py-3.5 px-3 text-center">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        ag.activo
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {ag.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(ag)}
                        className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="Editar Agencia"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {onDeleteShalomAgencia && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`¿Eliminar la agencia ${ag.nombre}?`)) {
                              onDeleteShalomAgencia(ag.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Eliminar Agencia"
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
          itemLabel="agencias"
        />
      </div>

      {/* Modal Crear / Editar Agencia */}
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
                    {editingAgencia ? 'Editar Agencia' : 'Nueva Agencia'}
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
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Código
                    </label>
                    <input
                      type="text"
                      required
                      value={codigoExterno}
                      onChange={(e) => setCodigoExterno(e.target.value)}
                      placeholder="Ej. SH-001"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nombre
                    </label>
                    <input
                      type="text"
                      required
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej. Agencia Shalom La Victoria"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Departamento
                    </label>
                    <input
                      type="text"
                      required
                      value={departamento}
                      onChange={(e) => setDepartamento(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Provincia
                    </label>
                    <input
                      type="text"
                      value={provincia}
                      onChange={(e) => setProvincia(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Distrito
                    </label>
                    <input
                      type="text"
                      value={distrito}
                      onChange={(e) => setDistrito(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Dirección
                  </label>
                  <input
                    type="text"
                    required
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    placeholder="Ej. Av. Iquitos 1150"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Teléfono
                    </label>
                    <input
                      type="text"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Horario
                    </label>
                    <input
                      type="text"
                      value={horario}
                      onChange={(e) => setHorario(e.target.value)}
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
                    label="Agencia habilitada para envíos"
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
