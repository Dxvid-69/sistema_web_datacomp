// ============================================================================
// TIPOS DE INTERFAZ DE USUARIO, MODOS DE VISTA, FILTROS Y TOASTS
// ============================================================================

import { Product } from './product';

export type ViewMode =
  | 'home'
  | 'catalog'
  | 'product-detail'
  | 'cart'
  | 'checkout'
  | 'order-confirmation'
  | 'account'
  | 'claims'
  | 'terms'
  | 'privacy'
  | 'warranty'
  | 'login'
  | 'register'
  | 'admin-login'
  | 'admin';

export interface FilterState {
  category: string;
  subCategory: string;
  brand: string[];
  minPrice: number;
  maxPrice: number;
  rating: number;
  inStockOnly: boolean;
  onSaleOnly: boolean;
  sortBy: 'relevance' | 'price-asc' | 'price-desc' | 'rating' | 'bestsellers' | 'newest';
  searchQuery: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export interface SetupSlotItem {
  slot: 'monitor' | 'desktop' | 'keyboard' | 'mouse' | 'headset' | 'mousepad';
  label: string;
  description: string;
  product?: Product;
}

