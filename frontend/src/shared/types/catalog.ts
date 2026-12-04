// ============================================================================
// 3. CATÁLOGO: CATEGORÍAS, SUBCATEGORÍAS Y MARCAS
// ============================================================================

export type CategoryId =
  | 'laptops'
  | 'computadoras'
  | 'componentes'
  | 'tarjetas-graficas'
  | 'procesadores'
  | 'memorias-ram'
  | 'almacenamiento'
  | 'monitores'
  | 'perifericos'
  | 'teclados'
  | 'mouse'
  | 'audifonos'
  | 'accesorios'
  | 'gaming'
  | 'redes'
  | 'impresoras';

export interface Categoria {
  id: CategoryId | string | number;
  nombre?: string;
  descripcion?: string | null;
  imagen_url?: string | null;
  activo?: boolean;
  created_at?: string;
  updated_at?: string;

  // Frontend store compatibility
  name?: string;
  description?: string;
  iconName?: string;
  itemCount?: number;
  parent?: string;
}

export type Category = Categoria & {
  id: CategoryId | string | number;
  name: string;
  imagen_url?: string | null;
  iconName?: string;
  itemCount?: number;
  description: string;
};

export interface Subcategoria {
  id: number | string;
  categoria_id: number | string;
  nombre: string;
  descripcion?: string | null;
  activo: boolean;
  created_at?: string;
  updated_at?: string;
  categoria_nombre?: string;
}

export interface Marca {
  id: number | string;
  nombre: string;
  activo: boolean;
  created_at?: string;
  updated_at?: string;
}

