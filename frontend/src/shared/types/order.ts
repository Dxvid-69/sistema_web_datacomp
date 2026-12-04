// ============================================================================
// 9. PEDIDOS, DETALLES, FACTURACIÓN Y CONSIGNATARIOS (V7)
// ============================================================================

import { CartItem } from './cart';
import { Cliente } from './customer';
import { Envio, ShippingData } from './logistics';
import { Pago, PaymentData } from './payment';

export type PedidoEstado =
  | 'PENDIENTE'
  | 'CONFIRMADO'
  | 'COMPLETADO'
  | 'CANCELADO'
  | 'FINALIZADO'
  | 'PREPARANDO'
  | 'LISTO_DESPACHO';

// Estandarización con ecommerce_datacomp_final_v7.sql (incluye soporte de compatibilidad legacy)
export type OrderStatus =
  | PedidoEstado
  | 'completado'
  | 'procesando'
  | 'enviado'
  | 'entregado'
  | 'cancelado';

export interface CustomerData {
  firstName: string;
  lastName: string;
  documentType: 'DNI' | 'CE' | 'RUC';
  documentNumber: string;
  phone: string;
  email: string;
}

export type TipoComprobante = 'BOLETA' | 'FACTURA';
export type TipoDocumentoFiscal = 'DNI' | 'CE' | 'RUC';

export interface PedidoFacturacion {
  pedido_id: number | string;
  tipo_comprobante: TipoComprobante;
  tipo_documento: TipoDocumentoFiscal;
  numero_documento: string;
  razon_social?: string;
  nombre_razon_social: string;
  telefono: string;
  correo: string;
  email?: string;
  direccion_fiscal?: string | null;
  created_at?: string;
}

export interface PedidoConsignatario {
  pedido_id: number | string;
  nombre_completo: string;
  tipo_documento: 'DNI' | 'CE' | 'PASAPORTE';
  numero_documento: string;
  telefono: string;
  created_at?: string;
}

export type PedidoEventoOrigen = 'SISTEMA' | 'ADMIN' | 'CLIENTE';
export type PedidoEventoTipo = 'PEDIDO' | 'PAGO' | 'ENVIO';

export interface PedidoEvento {
  id: number | string;
  pedido_id: number | string;
  usuario_id?: number | string | null;
  origen: PedidoEventoOrigen;
  tipo_evento: PedidoEventoTipo;
  estado_anterior?: string | null;
  estado_nuevo: string;
  descripcion?: string | null;
  ocurrido_en: string;
  usuario_nombre?: string;
}

export interface PedidoDetalle {
  id: number | string;
  pedido_id: number | string;
  producto_id?: number | string | null;
  promocion_id?: number | string | null;
  producto_sku: string;
  producto_nombre: string;
  cantidad: number;
  precio_unitario: number;
  descuento_porcentaje?: number;
  descuento: number;
  impuesto: number;
  total: number;
  created_at?: string;

  // Legacy alias
  sku?: string;
}

export interface Pedido {
  id: string;
  numero?: string;
  cliente_id?: number | string | null;
  cupon_id?: number | string | null;
  carrito_origen_id?: number | string | null;
  moneda?: 'PEN' | string;
  subtotal: number;
  descuento?: number;
  costo_envio?: number;
  impuesto?: number;
  total: number;
  estado?: PedidoEstado;
  reserva_vence_en?: string | null;
  notas_cliente?: string | null;
  notas_internas?: string | null;
  created_at?: string;
  updated_at?: string;

  // Legacy frontend aliases
  discount?: number;
  date?: string;
  customer?: CustomerData;
  shipping?: ShippingData;
  payment?: PaymentData;
  items?: CartItem[];
  status?: OrderStatus;
  couponCode?: string;
  shippingCost?: number;
  invoiceNumber?: string;
  deliveryEstimated?: string;
  trackingNumber?: string;
  courier?: string;

  // Relaciones SQL
  detalles?: PedidoDetalle[];
  facturacion?: PedidoFacturacion | null;
  consignatario?: PedidoConsignatario | null;
  envio?: Envio | null;
  pago?: Pago | null;
  eventos?: PedidoEvento[];
  cliente?: Cliente | null;
}

export type Order = Pedido & {
  customer: CustomerData;
  shipping: ShippingData;
  payment: PaymentData;
  items: CartItem[];
  discount: number;
  shippingCost: number;
  status: OrderStatus;
  date: string;
};
