// ============================================================================
// 6. CLIENTES, IDENTIDADES EXTERNAS Y FAVORITOS (V7)
// ============================================================================

export type TipoDocumentoCliente = 'DNI' | 'RUC' | 'CE' | 'PASAPORTE' | 'OTRO';

export interface Cliente {
  id: number | string;
  usuario_id?: number | string | null;
  nombres?: string;
  apellidos?: string;
  nombre?: string;
  name?: string;
  email?: string | null;
  telefono?: string | null;
  phone?: string;
  tipo_documento?: TipoDocumentoCliente | null;
  numero_documento?: string | null;
  password_hash?: string | null;
  email_verificado_en?: string | null;
  activo?: boolean;
  created_at?: string;
  updated_at?: string;
  total_pedidos?: number;
  total_gastado?: number;
  ciudad?: string;
  direccion_principal?: string | null;
  status_etiqueta?: 'activo' | 'inactivo' | 'vip';
}

export interface ClienteIdentidad {
  id: number | string;
  cliente_id: number | string;
  proveedor: 'GOOGLE';
  proveedor_usuario_id: string;
  created_at?: string;
}

export interface Favorito {
  cliente_id: number | string;
  producto_id: number | string;
  created_at?: string;
}
