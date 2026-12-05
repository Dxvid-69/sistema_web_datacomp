// ============================================================================
// SECCIONES DEL PANEL DE ADMINISTRACIÓN (MÓDULOS DEL SISTEMA - ENTIDADES SQL)
// ============================================================================

import { Cliente } from './customer';
import type { Notificacion } from './system';

export type AdminSection =
  | 'dashboard'
  // Entidades SQL Exactas (ecommerce_datacomp.sql)
  | 'productos'
  | 'categorias'
  | 'subcategorias'
  | 'marcas'
  | 'producto_especificaciones'
  | 'producto_promociones'
  | 'proveedores'
  | 'compras'
  | 'inventarios'
  | 'movimientos_inventario'
  | 'pedidos'
  | 'envios'
  | 'sedes_retiro'
  | 'shalom_agencias'
  | 'comprobantes'
  | 'comprobante_series'
  | 'pagos'
  | 'metodos_pago'
  | 'pago_eventos'
  | 'clientes'
  | 'producto_resenas'
  | 'cupones'
  | 'usuarios'
  | 'roles'
  | 'permisos'
  | 'auditorias'
  | 'notificaciones'
  | 'reclamos'
  | 'garantias'
  | 'configuracion_tienda'
  | 'reporte_ventas'
  | 'reporte_inventario'
  | 'profile'
  // Alias de compatibilidad legacy
  | 'products'
  | 'categories'
  | 'brands'
  | 'inventory'
  | 'orders'
  | 'shipping'
  | 'invoicing'
  | 'payments'
  | 'customers'
  | 'reviews'
  | 'coupons'
  | 'users'
  | 'notifications'
  | 'audit'
  | 'settings';

export type AdminNotification = Notificacion & {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'order' | 'stock' | 'customer' | 'system';
  linkSection?: AdminSection;
};

export type AdminCustomer = Cliente & {
  id: string;
  name: string;
  nombre?: string;
  email: string;
  phone: string;
  documentType: 'DNI' | 'CE' | 'RUC';
  documentNumber: string;
  totalOrders: number;
  totalSpent: number;
  city: string;
  registeredDate: string;
  status: 'active' | 'inactive' | 'vip';
  activo?: boolean;
  direccion_principal?: string | null;
};

