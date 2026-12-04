import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Order } from '@/shared/types';
import { authApi } from '@/features/auth/api/auth.api';
import { customerClient, tokenStorage } from '@/shared/api';

interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  documentType: 'DNI' | 'CE' | 'RUC';
  documentNumber: string;
  password: string;
}

interface AuthContextType {
  // Sesión independiente de Tienda Online (Cliente)
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; user?: User; error?: string }>;
  loginWithGoogle: (credential: string) => Promise<{ success: boolean; user?: User; error?: string }>;
  loginAsCustomer: () => void;
  loginWithDemoUser: () => void;
  register: (data: RegisterInput) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;

  // Sesión independiente de Portal Administrativo (Admin)
  adminUser: User | null;
  isAdmin: boolean;
  loginAdmin: (email: string, password: string) => Promise<{ success: boolean; user?: User; error?: string }>;
  loginAsAdmin: () => void;
  logoutAdmin: () => void;

  // Modales y pedidos
  orders: Order[];
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openAuthModal: (mode?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  setAuthModalMode: (mode: 'login' | 'register') => void;

  addOrder: (order: Order) => void;
  selectedOrderForDetail: Order | null;
  openOrderDetail: (order: Order) => void;
  closeOrderDetail: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const CUSTOMER_STORAGE_KEY = 'datacomp_customer_user';
const ADMIN_STORAGE_KEY = 'datacomp_admin_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Estado de Cliente (independiente del administrador)
  const [user, setUser] = useState<User | null>(() => {
    try {
      const hasCustomerToken = Boolean(tokenStorage.getAccessToken('customer'));
      if (!hasCustomerToken) return null;
      const stored = localStorage.getItem(CUSTOMER_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.role !== 'admin') {
          return { ...parsed, role: 'customer' };
        }
      }
      return null;
    } catch {
      return null;
    }
  });

  // 2. Estado de Administrador (independiente de la tienda online)
  const [adminUser, setAdminUser] = useState<User | null>(() => {
    try {
      const hasAdminToken = Boolean(tokenStorage.getAccessToken('admin'));
      if (!hasAdminToken) return null;
      const stored = localStorage.getItem(ADMIN_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed) {
          return { ...parsed, role: 'admin' };
        }
      }
      return null;
    } catch {
      return null;
    }
  });

  // Pedidos se consultan siempre en tiempo real desde la base de datos (sin cache local)
  const [orders, setOrders] = useState<Order[]>([]);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [selectedOrderForDetail, setSelectedOrderForDetail] = useState<Order | null>(null);

  // Eliminar cualquier dato local obsoleto del navegador (carrito, pedidos, direcciones, auth legacy)
  useEffect(() => {
    try {
      localStorage.removeItem('datacomp_auth_user');
      localStorage.removeItem('datacomp_user_addresses');
      localStorage.removeItem('datacomp_user_orders');
      localStorage.removeItem('datacomp_cart');
    } catch {}
  }, []);

  // Sincronizar perfil del cliente directamente desde PostgreSQL cuando tiene sesión activa
  useEffect(() => {
    const hasCustomerToken = Boolean(tokenStorage.getAccessToken('customer'));
    if (!hasCustomerToken) return;
    let cancelled = false;
    customerClient
      .get<any>('/customers/me')
      .then((res) => {
        if (cancelled || !res.data) return;
        const p = res.data;
        const fullName = p.name || '';
        const parts = fullName.trim().split(/\s+/);
        setUser({
          id: String(p.id),
          name: fullName,
          firstName: parts[0] || fullName,
          lastName: parts.slice(1).join(' ') || '',
          email: p.email || '',
          phone: p.phone || '',
          documentType: (p.documentType || 'DNI') as any,
          documentNumber: p.documentNumber || '',
          createdAt: p.createdAt ? String(p.createdAt).split('T')[0] : '',
          isVerified: true,
          role: 'customer',
        });
      })
      .catch(() => {
        // Token expirado o inválido manejado por interceptor
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CUSTOMER_STORAGE_KEY);
    }
  }, [user]);

  useEffect(() => {
    if (adminUser) {
      localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(adminUser));
    } else {
      localStorage.removeItem(ADMIN_STORAGE_KEY);
    }
  }, [adminUser]);

  const openAuthModal = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  // Login EXCLUSIVO para clientes en la tienda online
  const login = async (email: string, password = ''): Promise<{ success: boolean; user?: User; error?: string }> => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      return { success: false, error: 'Por favor ingresa un correo electrónico válido.' };
    }
    if (!password) {
      return { success: false, error: 'Por favor ingresa tu contraseña.' };
    }

    try {
      const res = await authApi.loginCustomer({ email: trimmed, password });
      tokenStorage.setSession('customer', res.accessToken, res.refreshToken);

      const fullName = res.user.name || trimmed.split('@')[0];
      const parts = fullName.trim().split(/\s+/);
      const customerUserObj: User = {
        id: String(res.user.id),
        name: fullName,
        firstName: parts[0] || fullName,
        lastName: parts.slice(1).join(' ') || '',
        email: res.user.email,
        phone: (res.user as any).phone || '',
        documentType: ((res.user as any).documentType as any) || 'DNI',
        documentNumber: (res.user as any).documentNumber || '',
        createdAt: new Date().toISOString().split('T')[0],
        isVerified: true,
        role: 'customer',
      };

      setUser(customerUserObj);
      setIsAuthModalOpen(false);
      return { success: true, user: customerUserObj };
    } catch (err: any) {
      console.warn('[AuthContext] Customer login error:', err);
      const errorMsg =
        err?.detail ||
        err?.response?.data?.detail ||
        err?.message ||
        'Credenciales inválidas. Verifica tu correo y contraseña de cliente.';
      return { success: false, error: errorMsg };
    }
  };

  // Login / Registro con Google Identity Services (ID Token JWT verificado en servidor)
  const loginWithGoogle = async (
    credential: string
  ): Promise<{ success: boolean; user?: User; error?: string }> => {
    if (!credential?.trim()) {
      return { success: false, error: 'No se recibió una credencial válida de Google.' };
    }

    try {
      const res = await authApi.googleLogin({ credential: credential.trim() });
      tokenStorage.setSession('customer', res.accessToken, res.refreshToken);

      const fullName = res.user.name || res.user.email.split('@')[0];
      const parts = fullName.trim().split(/\s+/);
      let customerUserObj: User = {
        id: String(res.user.id),
        name: fullName,
        firstName: parts[0] || fullName,
        lastName: parts.slice(1).join(' ') || '',
        email: res.user.email,
        phone: '',
        documentType: 'DNI',
        documentNumber: '',
        createdAt: new Date().toISOString().split('T')[0],
        isVerified: true,
        role: 'customer',
      };

      // Enriquecer con perfil persistido en PostgreSQL (teléfono, documento, etc.)
      try {
        const meRes = await customerClient.get<any>('/customers/me');
        if (meRes.data) {
          const p = meRes.data;
          const pName = p.name || fullName;
          const pParts = pName.trim().split(/\s+/);
          customerUserObj = {
            ...customerUserObj,
            name: pName,
            firstName: pParts[0] || pName,
            lastName: pParts.slice(1).join(' ') || '',
            phone: p.phone || '',
            documentType: (p.documentType || 'DNI') as any,
            documentNumber: p.documentNumber || '',
            createdAt: p.createdAt ? String(p.createdAt).split('T')[0] : customerUserObj.createdAt,
          };
        }
      } catch {
        // Si falla la sincronización adicional, mantenemos los datos verificados de Google
      }

      setUser(customerUserObj);
      setIsAuthModalOpen(false);
      return { success: true, user: customerUserObj };
    } catch (err: any) {
      console.warn('[AuthContext] Google login error:', err);
      const errorMsg =
        err?.detail ||
        err?.response?.data?.detail ||
        err?.message ||
        'No se pudo completar el inicio de sesión con Google.';
      return { success: false, error: errorMsg };
    }
  };

  // Login EXCLUSIVO para administradores en el portal admin (no afecta a la tienda online)
  const loginAdmin = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; user?: User; error?: string }> => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      return { success: false, error: 'Por favor ingresa un correo administrativo válido.' };
    }
    if (!password) {
      return { success: false, error: 'Por favor ingresa tu contraseña administrativa.' };
    }

    try {
      const res = await authApi.loginAdmin({ email: trimmed, password });
      tokenStorage.setSession('admin', res.accessToken, res.refreshToken);

      const fullName = res.user.name || 'Administrador Datacomp';
      const parts = fullName.trim().split(/\s+/);
      const adminUserObj: User = {
        id: String(res.user.id),
        name: fullName,
        firstName: parts[0] || 'Administrador',
        lastName: parts.slice(1).join(' ') || 'Datacomp',
        email: res.user.email,
        phone: (res.user as any).phone || '+51 1 424-8900',
        documentType: 'DNI',
        documentNumber: '',
        createdAt: new Date().toISOString().split('T')[0],
        isVerified: true,
        role: 'admin',
      };

      setAdminUser(adminUserObj);
      return { success: true, user: adminUserObj };
    } catch (err: any) {
      console.warn('[AuthContext] Admin login error:', err);
      const errorMsg =
        err?.detail ||
        err?.response?.data?.detail ||
        err?.message ||
        'Credenciales administrativas inválidas.';
      return { success: false, error: errorMsg };
    }
  };

  const loginAsCustomer = () => {
    login('andrea.castillo@example.com', 'CustomerSecure2026!');
  };

  const loginAsAdmin = () => {
    loginAdmin('admin@datacomp.pe', 'AdminSecure2026!');
  };

  const loginWithDemoUser = () => {
    login('andrea.castillo@example.com', 'CustomerSecure2026!');
  };

  const register = async (data: RegisterInput): Promise<{ success: boolean; error?: string }> => {
    if (!data.firstName.trim() || !data.lastName.trim()) {
      return { success: false, error: 'Por favor ingresa tus nombres y apellidos completos.' };
    }
    if (!data.email.trim() || !data.email.includes('@')) {
      return { success: false, error: 'Ingresa un correo electrónico válido.' };
    }
    if (!data.documentNumber.trim() || data.documentNumber.length < 8) {
      return { success: false, error: 'Ingresa un número de documento válido (mínimo 8 dígitos).' };
    }
    if (!data.phone.trim() || data.phone.length < 9) {
      return { success: false, error: 'El teléfono debe ser un celular válido de 9 dígitos.' };
    }
    if (!data.password || data.password.length < 6) {
      return { success: false, error: 'La contraseña debe contener al menos 6 caracteres.' };
    }

    try {
      const res = await authApi.registerCustomer({
        name: `${data.firstName.trim()} ${data.lastName.trim()}`,
        email: data.email.trim().toLowerCase(),
        password: data.password,
        phone: data.phone.trim(),
        documentType: data.documentType === 'RUC' ? 'RUC' : 'DNI',
        documentNumber: data.documentNumber.trim(),
      });

      tokenStorage.setSession('customer', res.accessToken, res.refreshToken);

      const newUser: User = {
        id: String(res.user.id),
        name: res.user.name,
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        email: res.user.email,
        phone: data.phone.trim(),
        documentType: data.documentType,
        documentNumber: data.documentNumber.trim(),
        createdAt: new Date().toISOString().split('T')[0],
        isVerified: true,
        role: 'customer',
      };

      setUser(newUser);
      setIsAuthModalOpen(false);
      return { success: true };
    } catch (err: any) {
      const errorMsg = err?.detail || err?.response?.data?.detail || err?.message || 'Error al registrar cliente.';
      return { success: false, error: errorMsg };
    }
  };

  // Cierra SOLO la sesión del cliente (sin tocar la sesión del administrador)
  const logout = () => {
    tokenStorage.clearSession('customer');
    setUser(null);
  };

  // Cierra SOLO la sesión del administrador (sin tocar la sesión del cliente)
  const logoutAdmin = () => {
    tokenStorage.clearSession('admin');
    setAdminUser(null);
  };

  const updateProfile = (data: Partial<User>) => {
    if (!user) return;
    const nextUser = { ...user, ...data };
    setUser(nextUser);
    const fullName =
      data.name || `${nextUser.firstName || ''} ${nextUser.lastName || ''}`.trim();
    customerClient
      .patch('/customers/me', {
        name: fullName || undefined,
        phone: nextUser.phone || undefined,
        documentNumber: nextUser.documentNumber || undefined,
      })
      .catch((err) => console.warn('[AuthContext] Error syncing profile to DB:', err));
  };

  const addOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
  };

  const openOrderDetail = (order: Order) => {
    setSelectedOrderForDetail(order);
  };

  const closeOrderDetail = () => {
    setSelectedOrderForDetail(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user && tokenStorage.getAccessToken('customer')),
        login,
        loginWithGoogle,
        loginAsCustomer,
        loginWithDemoUser,
        register,
        logout,
        updateProfile,

        adminUser,
        isAdmin: Boolean(adminUser && tokenStorage.getAccessToken('admin')),
        loginAdmin,
        loginAsAdmin,
        logoutAdmin,

        orders,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        setAuthModalMode,

        addOrder,
        selectedOrderForDetail,
        openOrderDetail,
        closeOrderDetail,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
