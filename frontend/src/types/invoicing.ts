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

export interface Comprobante {
  id: number | string;
  pedido_id: number | string;
  serie_id: number | string;
  numero: number;
  emisor_nombre: string;
  emisor_ruc?: string | null;
  cliente_nombre: string;
  cliente_tipo_documento: string;
  cliente_documento: string;
  cliente_direccion?: string | null;
  moneda: 'PEN' | string;
  subtotal: number;
  descuento: number;
  impuesto: number;
  total: number;
  estado: ComprobanteEstado;
  fecha_emision: string;
  motivo_anulacion?: string | null;
  anulado_en?: string | null;
  created_at?: string;
  serie_codigo?: string;
  serie_tipo?: ComprobanteSerieTipo;
  pedido_numero?: string;
}

