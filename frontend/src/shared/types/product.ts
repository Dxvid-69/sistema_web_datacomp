// ============================================================================
// 4. PRODUCTOS, IMÁGENES, ESPECIFICACIONES Y PROMOCIONES (V7)
// ============================================================================

import { CategoryId } from './catalog';
import { ProductReview } from './review';

export type DescuentoTipo = 'PORCENTAJE' | 'MONTO_FIJO';
export type ProductoEstado = 'ACTIVO' | 'INACTIVO' | 'BORRADOR' | 'PUBLICADO' | 'ARCHIVADO';

export interface Especificacion {
  id: number | string;
  nombre: string;
  grupo?: string | null;
  unidad?: string | null;
  descripcion?: string | null;
  activo: boolean;
  productCount?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ProductoEspecificacion {
  producto_id?: number | string;
  especificacion_id?: number | string;
  valor: string;
  posicion?: number;

  // Joined / Display data from especificaciones
  especificacion_nombre?: string;
  especificacion_grupo?: string | null;
  especificacion_unidad?: string | null;

  // Compatibilidad legacy
  id?: number | string;
  nombre?: string;
  grupo?: string | null;
  unidad?: string | null;
  created_at?: string;
  name?: string;
  value?: string;
}

export type ProductSpec = {
  name: string;
  value: string;
};

export interface ProductoImagen {
  id?: number | string;
  producto_id?: number | string;
  url: string;
  texto_alt?: string | null;
  posicion: number;
  created_at?: string;
}

export interface ProductoPromocion {
  id: number | string;
  producto_id: number | string;
  nombre: string;
  descripcion?: string | null;
  descuento_porcentaje: number;
  inicia_en: string;
  termina_en: string;
  activo: boolean;
  created_at?: string;
  updated_at?: string;

  // Display / Legacy compatibility
  producto_nombre?: string;
  tipo_descuento?: DescuentoTipo;
  valor_descuento?: number;
}

export interface Producto {
  id: string;
  subcategoria_id?: number | string;
  marca_id?: number | string | null;
  sku: string;
  nombre?: string;
  slug?: string;
  imagen_url?: string;
  descripcion?: string | null;
  precio_compra?: number;
  precio_venta?: number;
  descuento?: number;
  peso_kg?: number | null;
  garantia_meses?: number | null;
  estado?: ProductoEstado;
  destacado?: boolean;
  created_at?: string;
  updated_at?: string;

  // Relaciones cargadas / joins
  marca_nombre?: string;
  subcategoria_nombre?: string;
  categoria_id?: number | string;
  categoria_nombre?: string;
  imagenes?: ProductoImagen[];
  especificaciones?: ProductoEspecificacion[];
  promocion_vigente?: ProductoPromocion | null;
  stock_actual?: number;
  stock_reservado?: number;
  stock_minimo?: number;

  // Legacy field support for previous views
  precio?: number;
  precio_comparacion?: number | null;
  costo?: number | null;
  descuento_tipo?: DescuentoTipo | null;
  descuento_valor?: number | null;

  // Frontend Store / UI compatibility aliases
  name: string;
  brand: string;
  category: CategoryId;
  subCategory?: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  isOfferOfTheDay?: boolean;
  isFeatured?: boolean;
  isNew?: boolean;
  images: string[];
  visualType: 'laptop' | 'gpu' | 'cpu' | 'monitor' | 'keyboard' | 'mouse' | 'headset' | 'ssd' | 'ram' | 'desktop' | 'router';
  description: string;
  highlights: string[];
  specs: ProductSpec[];
  warrantyMonths: number;
  shippingAvailable: boolean;
  storePickup: boolean;
  colorOptions?: string[];
  reviews?: ProductReview[];
}

export type Product = Producto;
