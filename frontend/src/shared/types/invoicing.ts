// ============================================================================
// 13. COMPROBANTES DE PAGO Y SERIES SUNAT (ecommerce_datacomp.sql)
// ============================================================================

export type ComprobanteSerieTipo = 'FACTURA' | 'BOLETA' | 'NOTA_VENTA';

export interface ComprobanteSerie {
  id: number | string;
  tipo: ComprobanteSerieTipo;
  serie: string;
  siguiente_numero: number;
  activo: boolean;
  created_at?: string;
}

export type ComprobanteEstado = 'EMITIDO' | 'ANULADO';

export interface ComprobanteDetalle {
  id: string;
  producto_sku: string;
  descripcion: string;
  unidad_medida: string;
  cantidad: number;
  precio_unitario: number;
  descuento: number;
  subtotal: number;
  igv: number;
  total: number;
}

export interface Comprobante {
  id: number | string;
  pedido_id: number | string;
  serie_id: number | string;
  numero: number;
  emisor_nombre: string;
  emisor_ruc?: string | null;
  emisor_direccion?: string | null;
  emisor_telefono?: string | null;
  emisor_email?: string | null;
  cliente_nombre: string;
  cliente_tipo_documento: string;
  cliente_documento: string;
  cliente_direccion?: string | null;
  metodo_pago?: string | null;
  moneda: 'PEN' | string;
  subtotal: number;
  descuento: number;
  impuesto: number;
  total: number;
  estado: ComprobanteEstado;
  fecha_emision: string;
  hash_cpe?: string | null;
  detalles?: ComprobanteDetalle[];
  motivo_anulacion?: string | null;
  anulado_en?: string | null;
  created_at?: string;
  serie_codigo?: string;
  serie_tipo?: ComprobanteSerieTipo;
  pedido_numero?: string;
}

