export type CompraEstado = 'PENDIENTE' | 'RECIBIDA' | 'CANCELADA' | 'ANULADA';

export interface CompraDetalle {
  id?: number | string;
  compra_id?: number | string;
  producto_id: number | string;
  producto_nombre?: string;
  producto_sku?: string;
  cantidad: number;
  costo_unitario: number;
  subtotal: number;
  created_at?: string;
}

export interface Compra {
  id: number | string;
  numero: string;
  proveedor_id: number | string;
  proveedor_nombre?: string;
  proveedor_ruc?: string;
  usuario_id: number | string;
  usuario_nombre?: string;
  fecha: string;
  moneda: 'PEN';
  subtotal: number;
  impuesto: number;
  total: number;
  estado: CompraEstado;
  observacion?: string;
  documento_url?: string;
  recibida_en?: string | null;
  created_at?: string;
  updated_at?: string;
  detalles?: CompraDetalle[];
}

