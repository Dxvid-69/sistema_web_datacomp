// ============================================================================
// 1. CONFIGURACIÓN DE TIENDA (ecommerce_datacomp.sql -> configuracion_tienda)
// ============================================================================

export interface ConfiguracionTienda {
  id: 1;
  nombre: string;
  slug: string;
  razon_social?: string | null;
  ruc?: string | null;
  email_contacto?: string | null;
  telefono?: string | null;
  direccion?: string | null;
  moneda: 'PEN' | string;
  zona_horaria: string;
  porcentaje_impuesto: number; // Por defecto 18.00 (IGV)
  logo_url?: string | null;
  estado: 'ACTIVA' | 'MANTENIMIENTO';
  created_at?: string;
  updated_at?: string;
}

