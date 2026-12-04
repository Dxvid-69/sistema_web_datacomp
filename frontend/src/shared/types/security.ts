// ============================================================================
// 2. SEGURIDAD: USUARIOS STAFF, ROLES Y PERMISOS (RBAC)
// ============================================================================

export interface Usuario {
  id: number | string;
  nombre: string;
  email: string;
  password_hash?: string;
  email_verificado_en?: string | null;
  telefono?: string | null;
  activo: boolean;
  created_at?: string;
  updated_at?: string;
  // Joins y relaciones
  rol_codigo?: string;
  rol_nombre?: string;
  roles?: string[];
}

export interface Rol {
  id?: number | string;
  codigo: 'ADMIN' | 'CLIENTE' | string; // 'ADMIN' (Administrador) | 'CLIENTE' (Cliente comprador)
  nombre: string;
  descripcion?: string;
  created_at?: string;
}

export interface Permiso {
  id?: number | string;
  codigo: string;
  descripcion?: string | null;
}

export interface RolPermiso {
  rol_id?: number | string;
  rol_codigo?: string;
  permiso_id?: number | string;
  permiso_codigo?: string;
}

export interface UsuarioRol {
  usuario_id: number | string;
  rol_id?: number | string;
  rol_codigo?: string;
  asignado_en?: string;
}

