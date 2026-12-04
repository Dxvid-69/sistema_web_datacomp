// 14. NOTIFICACIONES Y AUDITORÍA (ecommerce_datacomp.sql)

import type { AdminSection } from './admin';

export type NotificacionCanal = 'INTERNA' | 'EMAIL';

export interface Notificacion {
  id: number | string;
  usuario_id?: number | string | null;
  cliente_id?: number | string | null;
  canal?: NotificacionCanal;
  titulo?: string;
  mensaje?: string;
  leida_en?: string | null;
  created_at?: string;

  // Legacy & UI support
  title?: string;
  message?: string;
  time?: string;
  read?: boolean;
  type?: 'order' | 'stock' | 'customer' | 'system' | 'billing';
  link_section?: AdminSection;
  linkSection?: AdminSection;
}

export interface Auditoria {
  id: number | string;
  usuario_id?: number | string | null;
  entidad: string;
  entidad_id: number | string;
  accion: 'INSERT' | 'UPDATE' | 'DELETE' | string;
  anterior?: Record<string, unknown> | null;
  nuevo?: Record<string, unknown> | null;
  created_at: string;
  usuario_nombre?: string;
}

