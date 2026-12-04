import React, { useState } from 'react';
import { MetodoPago } from '@/shared/types';
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Plus,
  Search,
  Zap,
  Edit2,
  Save,
  X,
  Layers
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import { AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminMetodosPagoSectionProps {
  paymentMethods: MetodoPago[];
  onToggleMethod: (id: string | number, activo: boolean) => void;
  onNavigateToPagos?: () => void;
}

export const AdminMetodosPagoSection: React.FC<AdminMetodosPagoSectionProps> = ({
  paymentMethods,
  onToggleMethod,
  onNavigateToPagos
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [filterTipo, setFilterTipo] = useState<string>('all');

  const filteredMethods = paymentMethods.filter((m) => {
    const matchesTipo = filterTipo === 'all' ? true : m.tipo === filterTipo;
    const q = search.toLowerCase();
    const matchesSearch =
      m.nombre.toLowerCase().includes(q) || m.codigo.toLowerCase().includes(q);
    return matchesTipo && matchesSearch;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedMethods,
  } = useAdminPagination(filteredMethods, 15, [search, filterTipo]);

  return (
    <div className="space-y-5 font-sans">
      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código de método o nombre..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#FF2D1A] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={filterTipo}
            onChange={(e) => setFilterTipo(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none bg-white text-slate-700 font-medium"
          >
            <option value="all">Todos los Tipos</option>
            <option value="PASARELA">Pasarela</option>
            <option value="BILLETERA">Billetera (Yape, Plin)</option>
          </select>

          {onNavigateToPagos && (
            <button
              type="button"
              onClick={onNavigateToPagos}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <CreditCard className="w-4 h-4 text-slate-600" />
              <span>Ver Pagos</span>
            </button>
          )}
        </div>
      </div>

      {/* Table: metodos_pago */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">Código</th>
                <th className="py-3.5 px-3">Método</th>
                <th className="py-3.5 px-3">Tipo</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedMethods.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-xs text-[#FF2D1A]">
                    {m.codigo}
                  </td>

                  <td className="py-3.5 px-3">
                    <span className="font-bold text-slate-900 block text-xs">{m.nombre}</span>
                  </td>

                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                        m.tipo === 'PASARELA'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : m.tipo === 'BILLETERA'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : m.tipo === 'TRANSFERENCIA'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {m.tipo}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-center">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                        m.activo
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {m.activo ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> HABILITADO
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3 text-slate-400" /> DESHABILITADO
                        </>
                      )}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        onToggleMethod(m.id, !m.activo);
                        addToast(
                          'Método de Pago',
                          `Método ${m.nombre} ${!m.activo ? 'habilitado' : 'deshabilitado'}.`,
                          'info'
                        );
                      }}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs cursor-pointer transition-all ${
                        m.activo
                          ? 'bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-700'
                          : 'bg-[#FF2D1A] hover:bg-[#e02614] text-white shadow-xs'
                      }`}
                    >
                      {m.activo ? 'Desactivar' : 'Activar'}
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
          itemLabel="métodos de pago"
        />
      </div>
    </div>
  );
};
