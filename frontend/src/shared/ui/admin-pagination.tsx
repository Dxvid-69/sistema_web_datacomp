import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const ADMIN_PAGE_SIZE = 15;

/**
 * Extrae timestamp numérico (ms) de fecha de creación desde cualquier entidad del panel admin.
 */
function extractCreatedTimestamp(item: any): number {
  if (!item || typeof item !== 'object') return 0;
  const raw =
    item.created_at ??
    item.createdAt ??
    item.fecha_creacion ??
    item.creado_en ??
    item.fecha_emision ??
    item.recibido_en ??
    item.pagado_en ??
    item.fecha_inicio ??
    item.fecha ??
    item.registeredDate ??
    item.date ??
    item.updated_at ??
    item.updatedAt ??
    null;

  if (!raw) return 0;
  if (typeof raw === 'number') return raw;
  const parsed = Date.parse(String(raw));
  if (!Number.isNaN(parsed)) return parsed;

  // Soporte para fechas formateadas dd/mm/yyyy o dd-mm-yyyy (es-PE)
  const dmY = String(raw).match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (dmY) {
    const [, dd, mm, yyyy] = dmY;
    const t = new Date(Number(yyyy), Number(mm) - 1, Number(dd)).getTime();
    if (!Number.isNaN(t)) return t;
  }
  return 0;
}

/**
 * Extrae identificador numérico para desempatar registros creados en el mismo milisegundo
 * (el último insertado tiene el mayor ID y aparece primero).
 */
function extractNumericId(item: any): number {
  if (!item || typeof item !== 'object') return 0;
  const raw = item.id ?? item.producto_id ?? item.pedido_id ?? item.pago_id ?? null;
  if (raw === null || raw === undefined) return 0;
  const num = Number(String(raw).replace(/[^\d]/g, ''));
  return Number.isFinite(num) ? num : 0;
}

/**
 * Ordena cualquier colección del panel admin por fecha de creación descendente
 * (el último registro agregado siempre es el primero en mostrarse).
 */
export function sortAdminRecordsNewestFirst<T>(items: T[]): T[] {
  if (!Array.isArray(items) || items.length <= 1) return items;
  return [...items].sort((a, b) => {
    const timeDiff = extractCreatedTimestamp(b) - extractCreatedTimestamp(a);
    if (timeDiff !== 0) return timeDiff;
    return extractNumericId(b) - extractNumericId(a);
  });
}

/**
 * Hook unificado de ordenamiento (más reciente primero) y paginación (15 por página)
 * para todos los módulos del panel administrativo.
 */
export function useAdminPagination<T>(
  items: T[],
  pageSize: number = ADMIN_PAGE_SIZE,
  resetDeps: readonly unknown[] = []
) {
  const [currentPage, setCurrentPage] = useState(1);

  const sortedItems = useMemo(() => sortAdminRecordsNewestFirst(items), [items]);
  const totalItems = sortedItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  // Resetear a página 1 cuando cambian filtros o búsqueda
  useEffect(() => {
    setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, resetDeps);

  // Ajustar si el total de páginas disminuye tras filtrar o eliminar
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedItems.slice(start, start + pageSize);
  }, [sortedItems, safePage, pageSize]);

  return {
    currentPage: safePage,
    setCurrentPage,
    totalPages,
    totalItems,
    pageSize,
    sortedItems,
    paginatedItems,
  };
}

interface AdminPaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
}

export const AdminPagination: React.FC<AdminPaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize = ADMIN_PAGE_SIZE,
  onPageChange,
  itemLabel = 'registros',
}) => {
  // Mostrar barra de paginación únicamente cuando excede el límite por página (> 15)
  if (totalItems <= pageSize || totalPages <= 1) {
    return null;
  }

  const startIndex = (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, totalItems);

  // Ventana inteligente de páginas con elipsis para catálogos grandes
  const getPageNumbers = (): Array<number | 'ellipsis'> => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: Array<number | 'ellipsis'> = [1];
    const left = Math.max(2, currentPage - 1);
    const right = Math.min(totalPages - 1, currentPage + 1);
    if (left > 2) pages.push('ellipsis');
    for (let p = left; p <= right; p++) {
      pages.push(p);
    }
    if (right < totalPages - 1) pages.push('ellipsis');
    pages.push(totalPages);
    return pages;
  };

  return (
    <div className="px-4 py-3.5 border-t border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
      <p className="text-slate-500 font-medium">
        Mostrando{' '}
        <span className="font-bold text-slate-900 tabular-nums">{startIndex}</span> –{' '}
        <span className="font-bold text-slate-900 tabular-nums">{endIndex}</span> de{' '}
        <span className="font-bold text-slate-900 tabular-nums">{totalItems}</span> {itemLabel}
      </p>

      <div className="flex items-center gap-1 flex-wrap justify-center">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Anterior</span>
        </button>

        {getPageNumbers().map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span key={`el-${idx}`} className="px-1.5 text-slate-400 font-bold select-none">
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              onClick={() => onPageChange(entry)}
              className={`min-w-[30px] h-[30px] px-2 rounded-xl font-bold tabular-nums transition-colors cursor-pointer ${
                entry === currentPage
                  ? 'bg-[#09090B] text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {entry}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span className="hidden sm:inline">Siguiente</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
