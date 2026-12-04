// ============================================================================
// USUARIO CLIENTE DE SESIÓN Y DIRECCIONES
// ============================================================================

export interface User {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  documentType: 'DNI' | 'CE' | 'RUC';
  documentNumber: string;
  createdAt: string;
  avatar?: string;
  isVerified?: boolean;
  role: 'customer' | 'admin';
}

export interface UserAddress {
  id: string;
  alias: string;
  recipientName: string;
  phone: string;
  department: string;
  province: string;
  district: string;
  address: string;
  reference: string;
  isDefault: boolean;
}

