// ============================================================================
// 5. INVENTARIOS Y MOVIMIENTOS (KARDEX ALMACÉN - V7)
// ============================================================================

export interface Inventario {
  producto_id: number | string;
  stock_actual: number;
  stock_reservado: number;
  stock_minimo: number;
  created_at?: string;
  updated_at?: string;
  producto_sku?: string;
  producto_nombre?: string;
}

export type MovimientoInventarioTipo = 'ENTRADA' | 'SALIDA' | 'AJUSTE' | 'RESERVA' | 'LIBERACION';

export interface MovimientoInventario {
  id: number | string;
  producto_id: number | string;
  compra_id?: number | string | null;
  pedido_id?: number | string | null;
  tipo: MovimientoInventarioTipo;
  cantidad: number;
  stock_anterior?: number;
  stock_nuevo?: number;
  reservado_anterior?: number;
  reservado_nuevo?: number;
  motivo?: string | null;
  usuario_id?: number | string | null;
  created_at?: string;

  // Joined display attributes
  producto_nombre?: string;
  producto_sku?: string;
  usuario_nombre?: string;
  pedido_numero?: string;
}
