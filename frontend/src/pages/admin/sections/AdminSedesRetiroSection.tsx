import React, { useState } from 'react';
import { SedeRetiro } from '@/shared/types';
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  Save,
  X,
  Store,
  MapPin,
  Clock,
  Phone
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import { ToggleSwitch, AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminSedesRetiroSectionProps {
  sedes: SedeRetiro[];
  onAddSede: (sede: Omit<SedeRetiro, 'id'>) => void;
  onUpdateSede: (id: string | number, updates: Partial<SedeRetiro>) => void;
  onDeleteSede?: (id: string | number) => void;
}

export const AdminSedesRetiroSection: React.FC<AdminSedesRetiroSectionProps> = ({
  sedes,
  onAddSede,
  onUpdateSede,
  onDeleteSede
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [filterActivo, setFilterActivo] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSede, setEditingSede] = useState<SedeRetiro | null>(null);

  // Form states
  const [nombre, setNombre] = useState('');
  const [departamento, setDepartamento] = useState('Lima');
  const [provincia, setProvincia] = useState('Lima');
  const [distrito, setDistrito] = useState('Miraflores');
  const [direccion, setDireccion] = useState('');
  const [referencia, setReferencia] = useState('');
  const [telefono, setTelefono] = useState('01 234-5678');
  const [horario, setHorario] = useState('Lun - Sáb: 10:00 AM - 8:00 PM');
  const [activo, setActivo] = useState(true);

  const filteredSedes = sedes.filter((s) => {
    const matchesActivo =
      filterActivo === 'all' ? true : filterActivo === 'active' ? s.activo : !s.activo;
    const q = search.toLowerCase();
    const name = s.nombre.toLowerCase();
    const dir = s.direccion.toLowerCase();
    const dist = (s.distrito || '').toLowerCase();
    return matchesActivo && (name.includes(q) || dir.includes(q) || dist.includes(q));
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedSedes,
  } = useAdminPagination(filteredSedes, 15, [search, filterActivo]);

  const handleOpenCreate = () => {
    setEditingSede(null);
    setNombre('');
    setDepartamento('Lima');
    setProvincia('Lima');
    setDistrito('Miraflores');
    setDireccion('');
    setReferencia('');
    setTelefono('01 234-5678');
    setHorario('Lun - Sáb: 10:00 AM - 8:00 PM');
    setActivo(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sede: SedeRetiro) => {
    setEditingSede(sede);
    setNombre(sede.nombre);
    setDepartamento(sede.departamento);
    setProvincia(sede.provincia);
    setDistrito(sede.distrito);
    setDireccion(sede.direccion);
    setReferencia(sede.referencia || '');
    setTelefono(sede.telefono || '');
    setHorario(sede.horario_atencion || sede.horario || '');
    setActivo(sede.activo);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !direccion.trim()) {
      addToast('Error', 'El nombre y la dirección son requeridos.', 'error');
      return;
    }

    const payload: Omit<SedeRetiro, 'id'> = {
      nombre: nombre.trim(),
      departamento: departamento.trim(),
      provincia: provincia.trim(),
      distrito: distrito.trim(),
      direccion: direccion.trim(),
      referencia: referencia.trim() || undefined,
      telefono: telefono.trim(),
      horario_atencion: horario.trim(),
      horario: horario.trim(),
      activo
    };

    if (editingSede) {
      onUpdateSede(editingSede.id, payload);
      addToast('Sede Actualizada', `Se actualizó la sede ${nombre.trim()}.`, 'success');
    } else {
      onAddSede(payload);
      addToast('Sede Creada', `Se registró la sede ${nombre.trim()}.`, 'success');
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Filter toolbar & Create Action */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, distrito o dirección..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#FF2D1A] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={filterActivo}
            onChange={(e) => setFilterActivo(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-[#FF2D1A] cursor-pointer"
          >
            <option value="all">Todas las Sedes</option>
            <option value="active">Activas</option>
            <option value="inactive">Inactivas</option>
          </select>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="bg-[#09090B] hover:bg-black text-white font-bold text-xs px-4 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Sede</span>
          </button>
        </div>
      </div>

      {/* Sedes Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 text-slate-500 font-bold border-b border-slate-200/80">
              <tr>
                <th className="py-3.5 px-4">Sede</th>
                <th className="py-3.5 px-3">Ubicación</th>
                <th className="py-3.5 px-3">Dirección</th>
                <th className="py-3.5 px-3">Teléfono</th>
                <th className="py-3.5 px-3">Horario</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedSedes.map((sede) => (
                <tr key={sede.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <Store className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-slate-900 block">{sede.nombre}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-3 text-slate-700">
                    <span className="font-semibold block">{sede.distrito}</span>
                    <span className="text-[10px] text-slate-400">
                      {sede.provincia}, {sede.departamento}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-slate-600 max-w-xs">
                    <span className="block truncate text-slate-800">{sede.direccion}</span>
                    {sede.referencia && (
                      <span className="text-[10px] text-slate-400 block truncate">
                        Ref: {sede.referencia}
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-3 text-slate-600 text-xs">
                    {sede.telefono}
                  </td>

                  <td className="py-3.5 px-3 text-slate-500 text-xs">
                    {sede.horario}
                  </td>

                  <td className="py-3.5 px-3 text-center">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        sede.activo
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {sede.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(sede)}
                        className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="Editar Sede"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {onDeleteSede && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`¿Eliminar la sede ${sede.nombre}?`)) {
                              onDeleteSede(sede.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Eliminar Sede"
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
          itemLabel="sedes"
        />
      </div>

      {/* Modal Crear / Editar Sede */}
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
                    {editingSede ? 'Editar Sede' : 'Nueva Sede'}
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
                    Nombre
                  </label>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Sede San Isidro Financial"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  />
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
                      required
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
                      required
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
                    placeholder="Ej. Av. Rivera Navarrete 495, Piso 1"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Referencia
                  </label>
                  <input
                    type="text"
                    value={referencia}
                    onChange={(e) => setReferencia(e.target.value)}
                    placeholder="Ej. A dos cuadras de la estación Canaval y Moreyra"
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
                      required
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
                      required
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
                    label="Habilitada para retiros"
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
