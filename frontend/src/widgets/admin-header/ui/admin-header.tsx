import React, { useState } from 'react';
import { AdminSection, AdminNotification } from '@/shared/types';
import {
  Menu,
  Bell,
  Moon,
  Sun,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useShop } from '@/context/ShopContext';

interface AdminHeaderProps {
  activeSection: AdminSection;
  setActiveSection: (sec: AdminSection) => void;
  onOpenMobileSidebar: () => void;
  notifications: AdminNotification[];
  unreadCount: number;
  onMarkAllAsRead: () => void;
  onOpenNewProductModal?: () => void;
  onOpenNewCategoryModal?: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  activeSection,
  setActiveSection,
  onOpenMobileSidebar,
  notifications,
  unreadCount,
  onMarkAllAsRead
}) => {
  const { addToast } = useShop();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const sectionTitles: Record<AdminSection, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Dashboard',
      subtitle: 'Panel general de métricas comerciales y estado del sistema'
    },
    productos: {
      title: 'Productos',
      subtitle: 'Catálogo maestro de hardware, precios de venta, costos y garantías'
    },
    categorias: {
      title: 'Categorías',
      subtitle: 'Familias maestras del catálogo comercial'
    },
    subcategorias: {
      title: 'Subcategorías',
      subtitle: 'Líneas y segmentos específicos por categoría'
    },
    marcas: {
      title: 'Marcas',
      subtitle: 'Fabricantes autorizados y socios tecnológicos oficiales'
    },
    producto_especificaciones: {
      title: 'Especificaciones',
      subtitle: 'Atributos y especificaciones técnicas del catálogo'
    },
    producto_promociones: {
      title: 'Promociones',
      subtitle: 'Promociones temporales y ofertas por producto'
    },
    inventarios: {
      title: 'Inventario',
      subtitle: 'Control de existencias físicas, stock reservado y mínimo'
    },
    movimientos_inventario: {
      title: 'Kardex',
      subtitle: 'Historial inmutable de entradas, salidas y ajustes'
    },
    compras: {
      title: 'Compras',
      subtitle: 'Órdenes de compra y recepción de mercadería'
    },
    proveedores: {
      title: 'Proveedores',
      subtitle: 'Directorio de distribuidores y mayoristas'
    },
    pedidos: {
      title: 'Pedidos',
      subtitle: 'Órdenes de venta y seguimiento comercial'
    },
    envios: {
      title: 'Envíos',
      subtitle: 'Despacho logístico, guías Shalom y retiros en sede'
    },
    sedes_retiro: {
      title: 'Sedes',
      subtitle: 'Puntos de recojo presencial en tienda'
    },
    garantias: {
      title: 'Garantías RMA',
      subtitle: 'Gestión de garantías técnicas por número de serie'
    },
    reclamos: {
      title: 'Libro de Reclamaciones',
      subtitle: 'Atención de reclamos y quejas INDECOPI'
    },
    shalom_agencias: {
      title: 'Shalom',
      subtitle: 'Red nacional de agencias Shalom para envíos'
    },
    comprobantes: {
      title: 'Comprobantes',
      subtitle: 'Facturación electrónica (Boletas y Facturas)'
    },
    comprobante_series: {
      title: 'Series',
      subtitle: 'Series autorizadas y correlativos de emisión'
    },
    pagos: {
      title: 'Pagos',
      subtitle: 'Transacciones, cobros, conciliación y reembolsos'
    },
    metodos_pago: {
      title: 'Métodos de Pago',
      subtitle: 'Medios de pago disponibles'
    },
    pago_eventos: {
      title: 'Eventos',
      subtitle: 'Registro de eventos y notificaciones de pago'
    },
    clientes: {
      title: 'Clientes',
      subtitle: 'Directorio oficial de clientes registrados'
    },
    producto_resenas: {
      title: 'Reseñas',
      subtitle: 'Moderación de calificaciones y opiniones'
    },
    cupones: {
      title: 'Cupones',
      subtitle: 'Códigos promocionales de descuento'
    },
    reporte_ventas: {
      title: 'Reporte de Ventas',
      subtitle: 'Análisis de ingresos mensuales, categorías y Top 10 productos más vendidos'
    },
    reporte_inventario: {
      title: 'Reporte de Inventario',
      subtitle: 'Unidades, valorización por categoría y alertas de stock bajo o agotado'
    },
    usuarios: {
      title: 'Usuarios',
      subtitle: 'Operadores administrativos con acceso al panel'
    },
    roles: {
      title: 'Roles',
      subtitle: 'Roles jerárquicos de autorización'
    },
    permisos: {
      title: 'Permisos',
      subtitle: 'Catálogo de privilegios'
    },
    auditorias: {
      title: 'Auditorías',
      subtitle: 'Trazabilidad histórica de operaciones'
    },
    notificaciones: {
      title: 'Notificaciones',
      subtitle: 'Alertas operativas de stock y compras'
    },
    configuracion_tienda: {
      title: 'Configuración',
      subtitle: 'Datos fiscales y parámetros globales de la tienda'
    },
    profile: {
      title: 'Mi Perfil',
      subtitle: 'Perfil del administrador en sesión'
    },
    // Legacy aliases
    products: {
      title: 'Productos',
      subtitle: 'Catálogo maestro de hardware'
    },
    categories: {
      title: 'Categorías',
      subtitle: 'Familias maestras del catálogo'
    },
    brands: {
      title: 'Marcas',
      subtitle: 'Fabricantes autorizados'
    },
    inventory: {
      title: 'Inventarios (Stock)',
      subtitle: 'Control de existencias físicas'
    },
    orders: {
      title: 'Pedidos',
      subtitle: 'Órdenes de compra y ventas'
    },
    shipping: {
      title: 'Envíos y Despacho',
      subtitle: 'Logística y despachos'
    },
    invoicing: {
      title: 'Comprobantes de Pago',
      subtitle: 'Facturación electrónica SUNAT'
    },
    payments: {
      title: 'Transacciones de Pago',
      subtitle: 'Transacciones y pasarelas'
    },
    customers: {
      title: 'Clientes',
      subtitle: 'Directorio oficial de compradores'
    },
    reviews: {
      title: 'Reseñas de Producto',
      subtitle: 'Reseñas de hardware'
    },
    audit: {
      title: 'Auditorías del Sistema',
      subtitle: 'Trazabilidad y auditoría SQL'
    },
    settings: {
      title: 'Configuración de Tienda',
      subtitle: 'Parámetros del sistema'
    },
    coupons: {
      title: 'Cupones de Descuento',
      subtitle: 'Códigos de descuento promocionales'
    },
    users: {
      title: 'Usuarios del Sistema',
      subtitle: 'Operadores del personal administrativo'
    },
    notifications: {
      title: 'Notificaciones',
      subtitle: 'Alertas operativas y notificaciones'
    }
  };

  const currentInfo = sectionTitles[activeSection] || {
    title: String(activeSection),
    subtitle: 'Módulo de Administración DataComp'
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 select-none font-sans">
      <div className="flex items-center justify-between px-4 sm:px-5 lg:px-6 h-16">
        {/* Left: Mobile hamburger + Active Section Entity Name */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-2 text-slate-700 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                {currentInfo.title}
              </h1>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block font-medium">
              {currentInfo.subtitle}
            </p>
          </div>
        </div>

        {/* Right: Notifications */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Theme Toggle simulation */}
          <button
            type="button"
            onClick={() => {
              setIsDarkMode(!isDarkMode);
              addToast(
                'Modo Visual',
                isDarkMode ? 'Modo Claro activado' : 'Modo Oscuro en preparación',
                'info'
              );
            }}
            className="p-2 text-slate-500 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
            title="Cambiar tema"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="relative p-2 text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              title="Notificaciones"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF3B1E] ring-2 ring-white" />
              )}
            </button>

            <AnimatePresence>
              {isNotifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-3xl shadow-xl border border-slate-100 p-4 space-y-3 z-50"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-xs font-black text-slate-900">
                      Notificaciones ({unreadCount} nuevas)
                    </span>
                    <button
                      onClick={() => {
                        onMarkAllAsRead();
                        setIsNotifOpen(false);
                      }}
                      className="text-[11px] font-bold text-[#FF3B1E] hover:underline cursor-pointer"
                    >
                      Leídas
                    </button>
                  </div>

                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {notifications.slice(0, 4).map((n) => (
                      <div
                        key={n.id}
                        className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs hover:bg-slate-100/70 transition-colors"
                      >
                        <p className="font-bold text-slate-900">{n.title}</p>
                        <p className="text-slate-500 text-[11px] mt-0.5 line-clamp-2">{n.message}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {n.time || 'Reciente'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      setActiveSection('notificaciones');
                      setIsNotifOpen(false);
                    }}
                    className="w-full text-center text-xs font-bold text-slate-700 hover:text-slate-900 py-1.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer block"
                  >
                    Ver todas las notificaciones →
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
};
