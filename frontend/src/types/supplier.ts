export interface Proveedor {
  id: number | string;
  nombre: string;
  razon_social?: string;
  ruc?: string;
  email?: string;
  telefono?: string;
  contacto_nombre?: string;
  contacto_telefono?: string;
  direccion?: string;
  contacto?: string; // Legacy alias for contacto_nombre
  activo: boolean;
  created_at?: string;
  updated_at?: string;
}

