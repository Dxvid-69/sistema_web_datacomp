import React, { useState } from 'react';
import { AdminSection } from '@/shared/types';
import { useAuth } from '@/context/AuthContext';
import { useShop } from '@/context/ShopContext';
import logoLight from '@/assets/datacomp-logo-light.png';
import {
  LayoutDashboard,
  ShoppingCart,
  ShoppingBag,
  Truck,
  FileText,
  CreditCard,
  Package,
  FolderTree,
  Tag,
  Warehouse,
  Users,
  Star,
  TicketPercent,
  UserCog,
  History,
  Bell,
  Settings,
  UserCheck,
  ExternalLink,
  LogOut,
  X,
  ChevronDown,
  ChevronUp,
  Store,
  Layers,
  FileCode,
  Shield,
  ArrowRightLeft,
  Sparkles,
  MapPin,
  Receipt,
  Building2,
  PanelLeftClose,
  PanelLeftOpen,
  BarChart3,
  TrendingUp,
  PieChart
} from 'lucide-react';

interface AdminSidebarProps {
  activeSection: AdminSection;
  setActiveSection: (section: AdminSection) => void;
  unreadCount: number;
  onCloseMobile?: () => void;
  onNavigateToStore: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

interface SidebarNavItem {
  section: AdminSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface SidebarGroup {
  key: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: SidebarNavItem[];
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeSection,
  setActiveSection,
  unreadCount,
  onCloseMobile,
  onNavigateToStore,
  isCollapsed = false,
  onToggleCollapse
}) => {
  const { logoutAdmin, adminUser } = useAuth();
  const { navigateTo } = useShop();

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    catalogo: true,
    inventarios: true,
    compras: true,
    pedidos: true,
    envios: true,
    pagos: true,
    clientes: true,
    reportes: true,
    usuarios: true,
    sistema: true
  });

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectSection = (section: AdminSection) => {
    setActiveSection(section);
    if (onCloseMobile) onCloseMobile();
  };

  const isCurrent = (section: AdminSection) => {
    if (activeSection === section) return true;
    if (section === 'productos' && activeSection === 'products') return true;
    if (section === 'categorias' && activeSection === 'categories') return true;
    if (section === 'marcas' && activeSection === 'brands') return true;
    if (section === 'inventarios' && activeSection === 'inventory') return true;
    if (section === 'pedidos' && activeSection === 'orders') return true;
    if (section === 'envios' && activeSection === 'shipping') return true;
    if (section === 'comprobantes' && activeSection === 'invoicing') return true;
    if (section === 'pagos' && activeSection === 'payments') return true;
    if (section === 'clientes' && activeSection === 'customers') return true;
    if (section === 'producto_resenas' && activeSection === 'reviews') return true;
    if (section === 'cupones' && activeSection === 'coupons') return true;
    if (section === 'auditorias' && activeSection === 'audit') return true;
    if (section === 'configuracion_tienda' && activeSection === 'settings') return true;
    return false;
  };

  const navGroups: SidebarGroup[] = [
    {
      key: 'catalogo',
      title: 'Catálogo',
      icon: Package,
      items: [
        { section: 'productos', label: 'Productos', icon: Package },
        { section: 'categorias', label: 'Categorías', icon: FolderTree },
        { section: 'subcategorias', label: 'Subcategorías', icon: Layers },
        { section: 'marcas', label: 'Marcas', icon: Tag },
        { section: 'producto_especificaciones', label: 'Especificaciones', icon: FileText },
        { section: 'producto_promociones', label: 'Promociones', icon: Sparkles }
      ]
    },
    {
      key: 'inventarios',
      title: 'Almacén',
      icon: Warehouse,
      items: [
        { section: 'inventarios', label: 'Inventario', icon: Warehouse },
        { section: 'movimientos_inventario', label: 'Kardex', icon: ArrowRightLeft }
      ]
    },
    {
      key: 'compras',
      title: 'Compras',
      icon: Building2,
      items: [
        { section: 'compras', label: 'Compras', icon: ShoppingBag },
        { section: 'proveedores', label: 'Proveedores', icon: Building2 }
      ]
    },
    {
      key: 'pedidos',
      title: 'Ventas',
      icon: ShoppingCart,
      items: [
        { section: 'pedidos', label: 'Pedidos', icon: ShoppingBag },
        { section: 'comprobantes', label: 'Comprobantes', icon: Receipt },
        { section: 'comprobante_series', label: 'Series', icon: FileText }
      ]
    },
    {
      key: 'envios',
      title: 'Logística',
      icon: Truck,
      items: [
        { section: 'envios', label: 'Envíos', icon: Truck },
        { section: 'sedes_retiro', label: 'Sedes', icon: Store },
        { section: 'shalom_agencias', label: 'Shalom', icon: MapPin }
      ]
    },
    {
      key: 'pagos',
      title: 'Finanzas',
      icon: CreditCard,
      items: [
        { section: 'pagos', label: 'Pagos', icon: CreditCard },
        { section: 'pago_eventos', label: 'Eventos', icon: FileCode }
      ]
    },
    {
      key: 'clientes',
      title: 'Clientes',
      icon: Users,
      items: [
        { section: 'clientes', label: 'Clientes', icon: Users },
        { section: 'producto_resenas', label: 'Reseñas', icon: Star },
        { section: 'cupones', label: 'Cupones', icon: TicketPercent }
      ]
    },
    {
      key: 'reportes',
      title: 'Reportes',
      icon: BarChart3,
      items: [
        { section: 'reporte_ventas', label: 'Ventas', icon: TrendingUp },
        { section: 'reporte_inventario', label: 'Inventario', icon: PieChart }
      ]
    },
    {
      key: 'usuarios',
      title: 'Seguridad',
      icon: Shield,
      items: [
        { section: 'usuarios', label: 'Usuarios', icon: UserCog },
        { section: 'roles', label: 'Roles', icon: Shield },
        { section: 'auditorias', label: 'Auditorías', icon: History }
      ]
    },
    {
      key: 'sistema',
      title: 'Sistema',
      icon: Settings,
      items: [
        { section: 'notificaciones', label: 'Notificaciones', icon: Bell, badge: unreadCount },
        { section: 'configuracion_tienda', label: 'Configuración', icon: Settings },
        { section: 'profile', label: 'Mi Perfil', icon: UserCheck }
      ]
    }
  ];

  return (
    <aside
      className={`${
        isCollapsed ? 'w-20' : 'w-64 sm:w-72'
      } bg-[#09090B] text-white flex flex-col h-full border-r border-zinc-800 select-none overflow-hidden font-sans transition-all duration-200`}
    >
      {/* Top Brand Header + Collapse Toggle */}
      <div
        className={`relative border-b border-zinc-800 flex items-center shrink-0 bg-[#09090B] ${
          isCollapsed ? 'p-3 flex-col gap-2.5 justify-center' : 'p-4 sm:p-5 justify-between gap-2'
        }`}
      >
        <div
          onClick={() => handleSelectSection('dashboard')}
          title="Ir al Dashboard General"
          className={`cursor-pointer group flex items-center transition-opacity hover:opacity-95 ${
            isCollapsed ? 'justify-center' : 'flex-col items-start min-w-0'
          }`}
        >
          {isCollapsed ? (
            <div className="w-10 h-10 rounded-xl bg-[#FF3B1E] flex items-center justify-center font-black text-sm text-white tracking-tight shadow-md">
              DC
            </div>
          ) : (
            <>
              <img
                src={logoLight}
                alt="DataComp"
                className="h-9 sm:h-10 w-auto max-w-[165px] object-contain shrink-0"
              />
              <span className="text-[9px] font-black uppercase tracking-widest text-[#FFA07A] block mt-1.5">
                PANEL DE ADMINISTRACIÓN
              </span>
            </>
          )}
        </div>

        {/* Desktop Minimize / Expand Sidebar Button */}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={isCollapsed ? 'Expandir barra lateral' : 'Minimizar barra lateral'}
            aria-label={isCollapsed ? 'Expandir barra lateral' : 'Minimizar barra lateral'}
            className="hidden lg:flex items-center justify-center p-2 rounded-xl bg-white/5 hover:bg-white/15 text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer shrink-0"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}

        {/* Mobile Close Button */}
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto min-h-0 p-2.5 space-y-2 no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {/* Dashboard Pill */}
        <button
          type="button"
          onClick={() => handleSelectSection('dashboard')}
          title="Dashboard"
          className={`w-full flex items-center ${
            isCollapsed ? 'justify-center p-2.5' : 'gap-3 px-3.5 py-2.5'
          } rounded-xl text-xs font-bold transition-all cursor-pointer ${
            isCurrent('dashboard')
              ? 'bg-[#FF3B1E] text-white shadow-md shadow-zinc-950/60 border border-zinc-700'
              : 'text-zinc-300/80 hover:bg-white/10 hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 text-white shrink-0" />
          {!isCollapsed && (
            <span className="font-semibold text-xs tracking-tight truncate">
              Dashboard
            </span>
          )}
        </button>

        {/* Groups */}
        {navGroups.map((group) => {
          const GroupIcon = group.icon;

          if (isCollapsed) {
            return (
              <div
                key={group.key}
                className="pt-2 border-t border-zinc-800/80 space-y-1 flex flex-col items-center"
              >
                {group.items.map((item) => {
                  const ItemIcon = item.icon;
                  const active = isCurrent(item.section);
                  return (
                    <button
                      key={item.section}
                      type="button"
                      onClick={() => handleSelectSection(item.section)}
                      title={`${group.title} · ${item.label}`}
                      className={`relative w-11 h-10 flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FF3B1E] text-white shadow-xs'
                          : 'text-zinc-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <ItemIcon className={`w-4 h-4 ${active ? 'text-white' : 'text-red-400'}`} />
                      {item.badge && item.badge > 0 ? (
                        <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#FF3B1E] text-white text-[9px] font-black flex items-center justify-center border border-[#09090B]">
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            );
          }

          return (
            <div key={group.key} className="space-y-0.5">
              <button
                type="button"
                onClick={() => toggleGroup(group.key)}
                className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-bold text-zinc-300/90 hover:text-white transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <GroupIcon className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span className="text-[11px] uppercase tracking-wider font-extrabold text-zinc-400 truncate">
                    {group.title}
                  </span>
                </span>
                {openGroups[group.key] ? (
                  <ChevronUp className="w-3.5 h-3.5 text-red-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-red-400 shrink-0" />
                )}
              </button>

              {openGroups[group.key] && (
                <div className="pl-4 space-y-0.5 pt-0.5">
                  {group.items.map((item) => {
                    const ItemIcon = item.icon;
                    const active = isCurrent(item.section);
                    return (
                      <button
                        key={item.section}
                        type="button"
                        onClick={() => handleSelectSection(item.section)}
                        className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'text-white bg-white/10 font-bold'
                            : 'text-zinc-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <ItemIcon className="w-3.5 h-3.5 text-red-400 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge && item.badge > 0 ? (
                          <span className="px-1.5 py-0.2 rounded-full bg-[#FF3B1E] text-white text-[9px] font-bold shrink-0">
                            {item.badge}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Area: User Profile Card */}
      <div className="p-2.5 border-t border-zinc-800 bg-[#09090B] shrink-0 relative z-30">
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            title={adminUser?.name || 'Administrador'}
            className={`w-full flex items-center ${
              isCollapsed ? 'justify-center p-2' : 'justify-between p-2'
            } rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors text-left cursor-pointer`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#FF3B1E] flex items-center justify-center font-black text-xs text-white shrink-0 shadow-xs">
                {adminUser?.name ? adminUser.name.slice(0, 2).toUpperCase() : 'AD'}
              </div>
              {!isCollapsed && (
                <div className="min-w-0">
                  <span className="text-xs font-bold text-white block truncate leading-tight">
                    {adminUser?.name || 'Administrador'}
                  </span>
                  <span className="text-[10px] text-zinc-400 block truncate">
                    {adminUser?.email || 'admin@datacomp.pe'}
                  </span>
                </div>
              )}
            </div>
            {!isCollapsed && (
              <ChevronUp
                className={`w-4 h-4 text-zinc-400 transition-transform shrink-0 ${
                  isUserMenuOpen ? 'rotate-180' : ''
                }`}
              />
            )}
          </button>

          {isUserMenuOpen && (
            <div
              className={`absolute bottom-full ${
                isCollapsed ? 'left-0 w-48' : 'left-0 right-0'
              } mb-2 p-1.5 bg-[#18181B] border border-zinc-700/80 rounded-2xl shadow-2xl space-y-1 z-50`}
            >
              <button
                type="button"
                onClick={() => {
                  setIsUserMenuOpen(false);
                  handleSelectSection('profile');
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#FF3B1E]" />
                <span>Mi Perfil</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsUserMenuOpen(false);
                  handleSelectSection('configuracion_tienda');
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-zinc-400" />
                <span>Configuración</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsUserMenuOpen(false);
                  onNavigateToStore();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                <span>Ver Tienda</span>
              </button>

              <div className="my-1 border-t border-zinc-800" />

              <button
                type="button"
                onClick={() => {
                  setIsUserMenuOpen(false);
                  logoutAdmin();
                  navigateTo('admin-login');
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-400 hover:text-white hover:bg-rose-600/20 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
