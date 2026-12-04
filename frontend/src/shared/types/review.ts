// ============================================================================
// 10. RESEÑAS DE PRODUCTO (ecommerce_datacomp.sql -> producto_resenas)
// ============================================================================

export type ResenaEstado = 'PENDIENTE' | 'PUBLICADA' | 'RECHAZADA';

export interface ProductoResena {
  id: number | string;
  producto_id: number | string;
  cliente_id: number | string;
  pedido_detalle_id?: number | string | null;
  calificacion: number; // 1 a 5
  titulo?: string | null;
  comentario: string;
  estado: ResenaEstado;
  created_at?: string;
  updated_at?: string;
  producto_nombre?: string;
  cliente_nombre?: string;
  cliente_email?: string;
  verificado?: boolean;
}

export type ProductReview = {
  id: string;
  userName: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
};

