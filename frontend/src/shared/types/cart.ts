// ============================================================================
// 7. CUPONES Y CARRITO DE COMPRAS (V7)
// ============================================================================

import { Product } from './product';

export type CuponTipo = 'PORCENTAJE' | 'FIJO';

export interface Cupon {
  id: number | string;
  codigo: string;
  descuento_porcentaje: number;
  minimo_compra: number;
  uso_maximo?: number | null;
  fecha_inicio?: string | null;
  fecha_fin?: string | null;
  activo: boolean;
  created_at?: string;
  updated_at?: string;
  usos_actuales?: number;

  // Compatibilidad legacy
  tipo?: CuponTipo;
  valor?: number;
}

export type CarritoEstado = 'ACTIVO' | 'CONVERTIDO' | 'ABANDONADO';

export interface Carrito {
  id: number | string;
  cliente_id?: number | string | null;
  token_invitado?: string | null;
  estado: CarritoEstado;
  expires_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CarritoDetalle {
  id: number | string;
  carrito_id: number | string;
  producto_id: number | string;
  cantidad: number;
  created_at?: string;
  agregado_en?: string;
}

export interface CartItem {
  cartItemId?: string;
  product: Product;
  quantity: number;
  selectedColor?: string;
}
