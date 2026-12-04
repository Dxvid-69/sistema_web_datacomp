import React, { useState } from 'react';
import { AdminNotification, AdminSection } from '@/shared/types';
import { AdminPagination, useAdminPagination } from '@/shared/ui';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  ShoppingBag,
  Users,
  Shield,
  Trash2,
  ExternalLink,
  CheckCheck
} from 'lucide-react';

interface AdminNotificationsSectionProps {
  notifications: AdminNotification[];
  onMarkAllAsRead: () => void;
  onMarkAsRead: (id: string) => void;
  onDeleteNotification: (id: string) => void;
  setActiveSection: (sec: AdminSection) => void;
}

export const AdminNotificationsSection: React.FC<AdminNotificationsSectionProps> = ({
  notifications,
  onMarkAllAsRead,
  onMarkAsRead,
  onDeleteNotification,
  setActiveSection
}) => {
  const [filter, setFilter] = useState<'all' | 'order' | 'stock' | 'customer' | 'system'>('all');

  const filteredNotifs = notifications.filter((n) => {
    if (filter === 'all') return true;
    return n.type === filter;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedNotifs,
  } = useAdminPagination(filteredNotifs, 15, [filter]);

  const getNotifIcon = (type: AdminNotification['type']) => {
    switch (type) {
      case 'order':
        return <ShoppingBag className="w-5 h-5 text-[#FF3B1E]" />;
      case 'stock':
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'customer':
        return <Users className="w-5 h-5 text-blue-500" />;
      default:
        return <Shield className="w-5 h-5 text-emerald-500" />;
    }
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Compact Filter & Actions Toolbar */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as any)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none bg-slate-50 text-slate-700 focus:border-[#FF3B1E] cursor-pointer"
        >
          <option value="all">Todas las Alertas</option>
          <option value="order">Pedidos Recibidos</option>
          <option value="stock">Stock Crítico</option>
          <option value="customer">Clientes</option>
          <option value="system">Sistema & SUNAT</option>
        </select>

        <button
          onClick={onMarkAllAsRead}
          className="bg-zinc-100 hover:bg-zinc-200 text-[#09090B] font-bold text-xs px-4 py-2 rounded-xl border border-zinc-300 transition-colors flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <CheckCheck className="w-4 h-4 text-[#FF3B1E]" />
          <span>Marcar todas como leídas</span>
        </button>
      </div>

      {/* Notification Cards */}
      <div className="space-y-3">
        {filteredNotifs.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-3xl border border-slate-200 text-slate-400">
            <Bell className="w-12 h-12 mx-auto mb-3 opacity-30 text-slate-500" />
            <p className="font-bold text-slate-700 text-sm">No hay notificaciones</p>
            <p className="text-xs text-slate-400 mt-1">Estás al día con todas las alertas del sistema.</p>
          </div>
        ) : (
          paginatedNotifs.map((notif) => (
            <div
              key={notif.id}
              className={`p-4 sm:p-5 rounded-3xl border transition-all flex items-start justify-between gap-4 ${
                notif.read
                  ? 'bg-white border-slate-200/80'
                  : 'bg-white border-[#FF3B1E]/40 shadow-xs ring-1 ring-[#FF3B1E]/10'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 shrink-0 mt-0.5">
                  {getNotifIcon(notif.type)}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">{notif.title}</h4>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-[#FF3B1E] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{notif.message}</p>
                  <span className="text-[10px] text-slate-400 font-medium block mt-2">
                    {notif.time || (notif.created_at ? new Date(notif.created_at).toLocaleString() : 'Reciente')}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {notif.linkSection && (
                  <button
                    onClick={() => setActiveSection(notif.linkSection!)}
                    className="text-xs font-bold text-[#FF3B1E] hover:text-[#09090B] flex items-center gap-1 transition-colors px-2.5 py-1.5 rounded-xl hover:bg-slate-50 cursor-pointer"
                  >
                    <span>Ver</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}

                {!notif.read && (
                  <button
                    onClick={() => onMarkAsRead(notif.id)}
                    className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                    title="Marcar como leída"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                )}

                <button
                  onClick={() => onDeleteNotification(notif.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  title="Eliminar notificación"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      {totalItems > 15 && (
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs">
          <AdminPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            onPageChange={setCurrentPage}
            itemLabel="notificaciones"
          />
        </div>
      )}
    </div>
  );
};

export const AdminNotificacionesSection = AdminNotificationsSection;
