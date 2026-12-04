import React, { useState } from 'react';
import { ProductoResena, ResenaEstado } from '@/shared/types';
import {
  Star,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  Search,
  MessageSquare,
  ShieldCheck,
  User,
  Filter
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminReviewsSectionProps {
  reviews: ProductoResena[];
  onUpdateReviewStatus: (id: string | number, estado: ResenaEstado) => void;
  onDeleteReview: (id: string | number) => void;
}

export const AdminReviewsSection: React.FC<AdminReviewsSectionProps> = ({
  reviews,
  onUpdateReviewStatus,
  onDeleteReview
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [filterEstado, setFilterEstado] = useState<string>('all');
  const [filterRating, setFilterRating] = useState<string>('all');

  // Métricas
  const promedio =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + r.calificacion, 0) / reviews.length).toFixed(1)
      : '5.0';
  const pendientes = reviews.filter((r) => r.estado === 'PENDIENTE').length;
  const publicadas = reviews.filter((r) => r.estado === 'PUBLICADA').length;

  const filteredReviews = reviews.filter((r) => {
    const matchesEstado = filterEstado === 'all' ? true : r.estado === filterEstado;
    const matchesRating = filterRating === 'all' ? true : r.calificacion === parseInt(filterRating);
    const q = search.toLowerCase();
    const prod = (r.producto_nombre || '').toLowerCase();
    const client = (r.cliente_nombre || '').toLowerCase();
    const comment = r.comentario.toLowerCase();
    return matchesEstado && matchesRating && (prod.includes(q) || client.includes(q) || comment.includes(q));
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedReviews,
  } = useAdminPagination(filteredReviews, 15, [search, filterEstado, filterRating]);

  return (
    <div className="space-y-5 font-sans">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                Calificación Promedio
              </p>
              <h3 className="text-2xl font-black text-amber-500 mt-1 flex items-center gap-1.5">
                <span>{promedio}</span>
                <span className="text-sm text-slate-400">/ 5.0</span>
              </h3>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center">
              <Star className="w-5 h-5 fill-amber-500" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Basado en reseñas de clientes verificados</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                Pendientes de Moderación
              </p>
              <h3 className="text-2xl font-black text-blue-600 mt-1">{pendientes} opiniones</h3>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Por revisar antes de publicación pública</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                Opiniones Publicadas
              </p>
              <h3 className="text-2xl font-black text-emerald-600 mt-1">{publicadas} activas</h3>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Visibles en ficha de producto en tienda</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por cliente, hardware o texto del comentario..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-[#FF2D1A] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none bg-white text-slate-700 font-medium"
          >
            <option value="all">Todos los Estados</option>
            <option value="PUBLICADA">PUBLICADA</option>
            <option value="PENDIENTE">PENDIENTE</option>
            <option value="RECHAZADA">RECHAZADA</option>
          </select>

          <select
            value={filterRating}
            onChange={(e) => setFilterRating(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none bg-white text-slate-700 font-medium"
          >
            <option value="all">Todas las Estrellas</option>
            <option value="5">⭐⭐⭐⭐⭐ (5 estrellas)</option>
            <option value="4">⭐⭐⭐⭐ (4 estrellas)</option>
            <option value="3">⭐⭐⭐ (3 estrellas)</option>
            <option value="2">⭐⭐ (2 estrellas)</option>
            <option value="1">⭐ (1 estrella)</option>
          </select>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-3">
        {paginatedReviews.map((rev) => (
          <div
            key={rev.id}
            className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-300 transition-colors"
          >
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-400">#{rev.id}</span>
                <span className="font-extrabold text-slate-900 text-sm">
                  {rev.producto_nombre || `Producto #${rev.producto_id}`}
                </span>

                <div className="flex items-center text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < rev.calificacion ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                      }`}
                    />
                  ))}
                </div>

                {rev.verificado && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    <ShieldCheck className="w-3 h-3" />
                    Compra verificada
                  </span>
                )}
              </div>

              {rev.titulo && <p className="text-xs font-bold text-slate-800">{rev.titulo}</p>}

              <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">"{rev.comentario}"</p>

              <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-1">
                <span className="flex items-center gap-1 font-semibold text-slate-600">
                  <User className="w-3 h-3" />
                  {rev.cliente_nombre || 'Cliente DataComp'}
                </span>
                <span>{rev.created_at ? new Date(rev.created_at).toLocaleDateString() : '-'}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
              <select
                value={rev.estado}
                onChange={(e) => {
                  onUpdateReviewStatus(rev.id, e.target.value as ResenaEstado);
                  addToast(
                    'Estado de Reseña',
                    `Reseña #${rev.id} actualizada a "${e.target.value}".`,
                    'info'
                  );
                }}
                className={`text-xs font-bold px-3 py-1.5 rounded-xl border cursor-pointer outline-none ${
                  rev.estado === 'PUBLICADA'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : rev.estado === 'PENDIENTE'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                <option value="PUBLICADA">PUBLICADA</option>
                <option value="PENDIENTE">PENDIENTE</option>
                <option value="RECHAZADA">RECHAZADA</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  if (confirm('¿Eliminar permanentemente esta reseña?')) {
                    onDeleteReview(rev.id);
                    addToast('Reseña Eliminada', 'Se borró el registro de la reseña.', 'info');
                  }
                }}
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                title="Eliminar"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}

        {filteredReviews.length === 0 && (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
            <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No hay reseñas para este filtro</p>
          </div>
        )}
      </div>
      {totalItems > 15 && (
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs">
          <AdminPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            onPageChange={setCurrentPage}
            itemLabel="reseñas"
          />
        </div>
      )}
    </div>
  );
};

export const AdminProductoResenasSection = AdminReviewsSection;
