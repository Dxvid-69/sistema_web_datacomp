// ============================================================================
// 8 & 12. ENVÍOS Y LOGÍSTICA (RETIRO / ENVÍO - V7)
// ============================================================================

export interface SedeRetiro {
  id: number | string;
  nombre: string;
  departamento: string;
  provincia: string;
  distrito: string;
  direccion: string;
  referencia?: string | null;
  telefono?: string | null;
  horario_atencion?: string | null;
  horario?: string | null; // Alias
  activo: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ShalomAgencia {
  id: number | string;
  codigo_externo?: string | null;
  nombre: string;
  departamento: string;
  provincia?: string | null;
  distrito?: string | null;
  direccion: string;
  referencia?: string | null;
  telefono?: string | null;
  horario?: string | null;
  activo: boolean;
  actualizado_en?: string;
}

export type EnvioModalidad = 'RETIRO' | 'ENVIO' | 'RETIRO_TIENDA' | 'SHALOM_AGENCIA';

export type EnvioEstado =
  | 'PENDIENTE'
  | 'PREPARANDO'
  | 'LISTO_DESPACHO'
  | 'ENTREGADO_A_SHALOM'
  | 'ENTREGADO'
  | 'EN_DESTINO'
  | 'LISTO_RETIRO'
  | 'ENTREGADO_CLIENTE'
  | 'CANCELADO'
  | 'RETIRADO_TIENDA'; // Soporte legacy para migraciones

export interface Envio {
  pedido_id: number | string;
  modalidad: EnvioModalidad;
  sede_retiro_id?: number | string | null;
  shalom_agencia_id?: number | string | null;
  destino_nombre: string;
  destino_departamento: string;
  destino_provincia?: string | null;
  destino_distrito?: string | null;
  destino_direccion: string;
  destino_telefono?: string | null;
  destino_horario?: string | null;
  costo_pagadero_destino?: number | null;
  estado: EnvioEstado;
  shalom_numero_orden?: string | null;
  shalom_codigo?: string | null;
  shalom_clave_cifrada?: string | null;
  agencia_origen_nombre?: string | null;
  fecha_entrega_agencia?: string | null;
  entregado_agencia_por?: number | string | null;
  fecha_llegada_destino?: string | null;
  fecha_entrega_cliente?: string | null;
  confirmado_entrega_por?: number | string | null;
  observacion_entrega?: string | null;
  evidencia_entrega_url?: string | null;
  created_at?: string;
  updated_at?: string;

  // Aliases para vistas y compatibilidad
  fecha_retiro_tienda?: string | null;
  sede_nombre?: string;
  shalom_agencia_nombre?: string;
  pedido_numero?: string;
}

export interface ShippingData {
  type: 'delivery' | 'pickup' | 'store-pickup' | 'shalom-agency' | 'shalom-home';
  department: string;
  province: string;
  district: string;
  address: string;
  reference: string;
  pickupStore?: string;
  storePickupName?: string;
  shalomAgency?: string;
  consigneeDni?: string;
  consigneeName?: string;
  consigneePhone?: string;
  estimatedDeliveryDate: string;
  cost: number;
}
