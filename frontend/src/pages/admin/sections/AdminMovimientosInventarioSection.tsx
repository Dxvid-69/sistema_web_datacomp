import React, { useState } from 'react';
import { AdminPagination, useAdminPagination } from '@/shared/ui';
import { operationsApi } from '@/entities/operations/api/operations.api';
import {
  MovimientoInventario,
  MovimientoInventarioTipo,
  Product
} from '@/shared/types';
import {
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  Lock,
  Unlock,
  Search,
  Warehouse,
  Download
} from 'lucide-react';

interface AdminMovimientosInventarioSectionProps {
  movements: MovimientoInventario[];
  products: Product[];
  onNavigateToInventarios?: () => void;
}

export const AdminMovimientosInventarioSection: React.FC<AdminMovimientosInventarioSectionProps> = ({
  movements,
  products,
  onNavigateToInventarios
}) => {
  const [search, setSearch] = useState('');
  const [filterTipo, setFilterTipo] = useState<string>('all');

  const filteredMovements = movements.filter((m) => {
    const matchesFilter = filterTipo === 'all' ? true : m.tipo === filterTipo;
    const q = search.toLowerCase();
    const sku = (m.producto_sku || '').toLowerCase();
    const name = (m.producto_nombre || '').toLowerCase();
    const reason = (m.motivo || '').toLowerCase();
    const matchesSearch = sku.includes(q) || name.includes(q) || reason.includes(q);
    return matchesFilter && matchesSearch;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedMovements,
  } = useAdminPagination(filteredMovements, 15, [search, filterTipo]);

  const getTipoBadge = (tipo: MovimientoInventarioTipo) => {
    switch (tipo) {
      case 'ENTRADA':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />
            Entrada
          </span>
        );
      case 'SALIDA':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
            <ArrowUpRight className="w-3.5 h-3.5 text-rose-600" />
            Salida
          </span>
        );
      case 'AJUSTE':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            <RefreshCw className="w-3 h-3 text-blue-600" />
            Ajuste
          </span>
        );
      case 'RESERVA':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            <Lock className="w-3 h-3 text-amber-600" />
            Reserva
          </span>
        );
      case 'LIBERACION':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
            <Unlock className="w-3 h-3 text-purple-600" />
            Liberación
          </span>
        );
      default:
        return <span className="text-xs font-semibold">{tipo}</span>;
    }
  };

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
            placeholder="Buscar por SKU, producto o motivo del movimiento..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={filterTipo}
            onChange={(e) => setFilterTipo(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none bg-slate-50 text-slate-700 focus:border-[#FF3B1E]"
          >
            <option value="all">Todos los Tipos</option>
            <option value="ENTRADA">Entrada</option>
            <option value="SALIDA">Salida</option>
            <option value="AJUSTE">Ajuste</option>
            <option value="RESERVA">Reserva</option>
            <option value="LIBERACION">Liberación</option>
          </select>

          <button
            type="button"
            onClick={() =>
              operationsApi.downloadAdminCsv(
                '/admin/inventory/export-kardex-csv',
                `kardex_inventario_${new Date().toISOString().split('T')[0]}.csv`,
              )
            }
            className="bg-[#09090B] hover:bg-zinc-800 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Kardex CSV</span>
          </button>

          {onNavigateToInventarios && (
            <button
              type="button"
              onClick={onNavigateToInventarios}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-3.5 py-2 rounded-xl border border-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Warehouse className="w-4 h-4 text-slate-600" />
              <span>Ver Stock Actual</span>
            </button>
          )}
        </div>
      </div>

      {/* Table: movimientos_inventario (No # column, uniform text-xs sizing) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-semibold">
              <tr>
                <th className="py-3.5 px-4">Fecha y Hora</th>
                <th className="py-3.5 px-3">Producto / SKU</th>
                <th className="py-3.5 px-3 text-center">Tipo</th>
                <th className="py-3.5 px-3 text-center">Cantidad</th>
                <th className="py-3.5 px-3 text-center">Balance Stock</th>
                <th className="py-3.5 px-3 text-center">Reservado</th>
                <th className="py-3.5 px-3">Motivo</th>
                <th className="py-3.5 px-3">Operador</th>
                <th className="py-3.5 px-4 text-center">Referencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredMovements.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-xs text-slate-400">
                    No se registran movimientos de inventario
                  </td>
                </tr>
              ) : (
                paginatedMovements.map((mov) => (
                  <tr key={mov.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 text-slate-600 text-xs whitespace-nowrap">
                      {mov.created_at
                        ? new Date(mov.created_at).toLocaleString('es-PE', {
                            dateStyle: 'short',
                            timeStyle: 'short'
                          })
                        : '—'}
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="font-bold text-slate-900 text-xs block">
                        {mov.producto_nombre || 'Hardware'}
                      </span>
                      <span className="text-slate-400 text-xs">
                        {mov.producto_sku || `Prod #${mov.producto_id}`}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      {getTipoBadge(mov.tipo)}
                    </td>

                    <td className="py-3.5 px-3 text-center font-bold text-slate-900 text-xs tabular-nums">
                      {mov.tipo === 'SALIDA' ? `-${mov.cantidad}` : `+${mov.cantidad}`} un.
                    </td>

                    <td className="py-3.5 px-3 text-center text-xs tabular-nums">
                      {mov.stock_anterior !== undefined && mov.stock_nuevo !== undefined ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                          <span className="text-slate-400">{mov.stock_anterior}</span>
                          <span>→</span>
                          <span className="font-bold text-slate-900">{mov.stock_nuevo}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-center text-xs tabular-nums">
                      {mov.reservado_anterior !== undefined && mov.reservado_nuevo !== undefined ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                          <span className="text-amber-500/70">{mov.reservado_anterior}</span>
                          <span>→</span>
                          <span className="font-bold">{mov.reservado_nuevo}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-slate-600 text-xs max-w-xs truncate">
                      {mov.motivo}
                    </td>

                    <td className="py-3.5 px-3 text-slate-600 text-xs">
                      {mov.usuario_nombre || 'Sistema'}
                    </td>

                    <td className="py-3.5 px-4 text-center text-slate-600 text-xs">
                      {mov.pedido_id ? (
                        <span className="font-bold text-slate-800">
                          Pedido #{mov.pedido_id}
                        </span>
                      ) : mov.compra_id ? (
                        <span className="font-bold text-blue-700">
                          Compra #{mov.compra_id}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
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
          itemLabel="movimientos"
        />
      </div>
    </div>
  );
};
