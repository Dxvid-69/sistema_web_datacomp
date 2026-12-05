import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  Product,
  CartItem,
  ViewMode,
  FilterState,
  Order,
  ToastMessage
} from '../types';
import { useAuth } from './AuthContext';
import { categoryApi } from '@/entities/category/api/category.api';
import { cartApi, CartSummaryDto } from '@/entities/cart/api/cart.api';

interface ShopContextType {
  cartId: string | null;
  cart: CartItem[];
  isCartLoading: boolean;
  refreshCart: () => Promise<CartSummaryDto | null>;
  addToCart: (product: Product, quantity?: number, selectedColor?: string) => boolean;
  addToCartAsync: (product: Product, quantity?: number, selectedColor?: string) => Promise<boolean>;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: (syncBackend?: boolean) => void;
  cartCount: number;
  cartSubtotal: number;
  cartDiscount: number;
  cartShipping: number;
  cartTotal: number;

  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  activeView: ViewMode;
  selectedProductId: string | null;
  selectedCategory: string | null;
  searchQuery: string;
  filterState: FilterState;
  setFilterState: (updates: Partial<FilterState>) => void;
  resetFilters: () => void;
  navigateTo: (
    view: ViewMode,
    options?: { productId?: string; category?: string; subCategory?: string; query?: string }
  ) => void;

  toasts: ToastMessage[];
  addToast: (
    title: string,
    message: string,
    type?: 'success' | 'error' | 'info' | 'warning'
  ) => void;
  removeToast: (id: string) => void;

  couponCode: string | null;
  couponDiscountAmount: number;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;

  completedOrder: Order | null;
  setCompletedOrder: (order: Order | null) => void;

  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;

  compareList: Product[];
  toggleCompare: (product: Product) => void;
  clearCompare: () => void;
  isComparing: (productId: string) => boolean;
  isCompareModalOpen: boolean;
  setIsCompareModalOpen: (open: boolean) => void;

  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
}

const initialFilters: FilterState = {
  category: 'all',
  subCategory: 'all',
  brand: [],
  minPrice: 0,
  maxPrice: 15000,
  rating: 0,
  inStockOnly: false,
  onSaleOnly: false,
  sortBy: 'relevance',
  searchQuery: ''
};

function mapServerCartToItems(summary: CartSummaryDto, prevItems: CartItem[] = []): CartItem[] {
  const prevByProductId = new Map(prevItems.map((it) => [String(it.product.id), it]));
  return (summary.items || []).map((dto) => {
    const prev = prevByProductId.get(String(dto.productId));
    const unitPrice = parseFloat(dto.unitPrice) || 0;
    const imgUrl = dto.imagen_url || dto.mainImageUrl || prev?.product.imagen_url || prev?.product.images?.[0] || '';
    const stock = typeof dto.availableStock === 'number' ? dto.availableStock : (prev?.product.stock ?? 0);

    const product: Product = {
      ...(prev?.product || ({} as Product)),
      id: String(dto.productId),
      sku: dto.sku,
      name: dto.productName,
      nombre: dto.productName,
      imagen_url: imgUrl || undefined,
      images: imgUrl ? [imgUrl] : (prev?.product.images || []),
      price: unitPrice,
      precio_venta: unitPrice,
      discountPercent: dto.discountPercentage ? Number(dto.discountPercentage) : prev?.product.discountPercent,
      stock,
      stock_actual: stock,
      brand: prev?.product.brand || 'DataComp',
      category: prev?.product.category || 'laptops',
      rating: prev?.product.rating ?? 4.8,
      reviewCount: prev?.product.reviewCount ?? 0,
      visualType: prev?.product.visualType || 'laptop',
      description: prev?.product.description || '',
      highlights: prev?.product.highlights || ['Garantía oficial'],
      specs: prev?.product.specs || [],
      warrantyMonths: prev?.product.warrantyMonths ?? 12,
      shippingAvailable: true,
      storePickup: true,
    };

    return {
      cartItemId: String(dto.id),
      product,
      quantity: Number(dto.quantity || 1),
      selectedColor: prev?.selectedColor,
    };
  });
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

const VIEW_PATHS: Partial<Record<ViewMode, string>> = {
  home: '/',
  catalog: '/catalogo',
  cart: '/carrito',
  checkout: '/checkout',
  'order-confirmation': '/confirmacion',
  account: '/mi-cuenta',
  claims: '/libro-reclamaciones',
  terms: '/terminos',
  privacy: '/privacidad',
  warranty: '/garantias',
  login: '/login',
  register: '/registro',
  'admin-login': '/admin-login',
  admin: '/admin',
};

function resolveViewFromLocation(): { view: ViewMode; productId?: string } {
  if (typeof window === 'undefined') return { view: 'home' };
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const prodMatch = /^\/producto\/([^/]+)$/.exec(path);
  if (prodMatch) {
    return { view: 'product-detail', productId: decodeURIComponent(prodMatch[1]) };
  }
  const params = new URLSearchParams(window.location.search);
  const viewParam = params.get('view') as ViewMode | null;
  if (path.startsWith('/admin-login')) return { view: 'admin-login' };
  if (path.startsWith('/admin')) return { view: 'admin' };
  const byPath = Object.entries(VIEW_PATHS).find(([, p]) => p === path);
  if (byPath) return { view: byPath[0] as ViewMode };
  if (viewParam && Object.keys(VIEW_PATHS).includes(viewParam)) {
    return { view: viewParam };
  }
  return { view: 'home' };
}

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();

  // Carrito 100% persistido y consumido desde PostgreSQL (CERO localStorage)
  const [cartId, setCartId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartLoading, setIsCartLoading] = useState<boolean>(false);
  const [wishlist, setWishlist] = useState<string[]>([]);

  const initialLoc = resolveViewFromLocation();
  const [activeView, setActiveView] = useState<ViewMode>(initialLoc.view);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(initialLoc.productId ?? null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterState, setFilterStateState] = useState<FilterState>(initialFilters);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [couponDiscountRate, setCouponDiscountRate] = useState<number>(0);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [isCartDrawerOpen, setIsCartDrawerOpenState] = useState<boolean>(false);
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const lastAddRef = useRef<{ key: string; time: number } | null>(null);
  const lastToastRef = useRef<{ title: string; message: string; time: number } | null>(null);
  const cartIdRef = useRef<string | null>(null);
  cartIdRef.current = cartId;
  const inFlightCartRefreshRef = useRef<Promise<CartSummaryDto | null> | null>(null);
  const cartMutationQueueRef = useRef<Promise<unknown>>(Promise.resolve());

  // Eliminar cualquier carrito residual antiguo de localStorage y escuchar popstate
  useEffect(() => {
    try {
      localStorage.removeItem('datacomp_cart');
      localStorage.removeItem('datacomp_user_orders');
    } catch {}
    const onPopState = () => {
      const next = resolveViewFromLocation();
      setActiveView(next.view);
      if (next.productId) setSelectedProductId(next.productId);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshCart = useCallback(async (): Promise<CartSummaryDto | null> => {
    if (!isAuthenticated) {
      cartIdRef.current = null;
      setCartId(null);
      setCart([]);
      return null;
    }

    // Si ya hay una recarga en curso, reutilizar la misma promesa para evitar POST /carts concurrentes
    if (inFlightCartRefreshRef.current) {
      return inFlightCartRefreshRef.current;
    }

    const promise = (async () => {
      // Esperar cualquier mutación pendiente de carrito antes de consultar el resumen en BD
      try {
        await cartMutationQueueRef.current;
      } catch {}

      setIsCartLoading(true);
      try {
        const summary = await cartApi.getOrCreateCart();
        cartIdRef.current = summary.id;
        setCartId(summary.id);
        setCart((prev) => mapServerCartToItems(summary, prev));
        return summary;
      } catch (err) {
        console.warn('[ShopContext] Error al cargar carrito desde la base de datos:', err);
        return null;
      } finally {
        setIsCartLoading(false);
        inFlightCartRefreshRef.current = null;
      }
    })();

    inFlightCartRefreshRef.current = promise;
    return promise;
  }, [isAuthenticated]);

  // Cargar carrito y favoritos reales desde PostgreSQL al autenticar cliente
  useEffect(() => {
    if (!isAuthenticated) {
      setCartId(null);
      setCart([]);
      setWishlist([]);
      setCouponCode(null);
      setCouponDiscountRate(0);
      setIsCartDrawerOpenState(false);
      if (activeView === 'cart' || activeView === 'checkout') {
        setActiveView('login');
      }
      return;
    }

    refreshCart();

    cartApi
      .listFavorites()
      .then((favs) => {
        setWishlist(favs.map((f: any) => String(f.productId ?? f.id)));
      })
      .catch(() => {
        setWishlist([]);
      });
  }, [isAuthenticated, user?.id]);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addToast = (
    title: string,
    message: string,
    type: 'success' | 'error' | 'info' | 'warning' = 'info'
  ) => {
    const now = Date.now();
    if (
      lastToastRef.current &&
      lastToastRef.current.title === title &&
      lastToastRef.current.message === message &&
      now - lastToastRef.current.time < 500
    ) {
      return;
    }
    lastToastRef.current = { title, message, time: now };

    const id = now.toString() + Math.random().toString(36).substring(2, 5);
    const newToast: ToastMessage = { id, title, message, type };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const setIsCartDrawerOpen = (open: boolean) => {
    if (open && !isAuthenticated) {
      addToast(
        'Inicia sesión para ver tu carrito',
        'Debes iniciar sesión con tu cuenta de cliente para visualizar y gestionar tu carrito.',
        'warning'
      );
      setActiveView('login');
      return;
    }
    if (open && isAuthenticated) {
      refreshCart();
    }
    setIsCartDrawerOpenState(open);
  };

  const toggleCompare = (product: Product) => {
    const exists = compareList.some((p) => p.id === product.id);
    if (exists) {
      setCompareList((prev) => prev.filter((p) => p.id !== product.id));
      return;
    }
    if (compareList.length >= 4) {
      addToast(
        'Límite de comparación',
        'Puedes comparar un máximo de 4 productos a la vez.',
        'warning'
      );
      return;
    }
    setCompareList((prev) => [...prev, product]);
    addToast(
      'Añadido a comparación',
      `"${product.name.slice(0, 30)}..." agregado al comparador técnico.`,
      'info'
    );
  };

  const clearCompare = () => setCompareList([]);
  const isComparing = (productId: string) => compareList.some((p) => p.id === productId);

  // Métricas calculadas desde los ítems reales de BD
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  const cartShipping = cartSubtotal >= 199 || cart.length === 0 ? 0 : 25;
  const couponDiscountAmount = Math.round(cartSubtotal * couponDiscountRate * 100) / 100;
  const cartDiscount = couponDiscountAmount;
  const cartTotal = Math.max(0, cartSubtotal - cartDiscount + (cart.length > 0 ? cartShipping : 0));

  // Agregar al carrito directamente en PostgreSQL (versión awaitable y serializada)
  const addToCartAsync = async (
    product: Product,
    quantity = 1,
    selectedColor?: string
  ): Promise<boolean> => {
    if (!isAuthenticated) {
      setQuickViewProduct(null);
      addToast(
        'Inicia sesión para comprar',
        'Debes iniciar sesión con tu cuenta de cliente para agregar productos al carrito.',
        'warning'
      );
      setActiveView('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return false;
    }

    const now = Date.now();
    const itemKey = `${product.id}_${selectedColor || ''}`;
    if (
      lastAddRef.current &&
      lastAddRef.current.key === itemKey &&
      now - lastAddRef.current.time < 450
    ) {
      return false;
    }
    lastAddRef.current = { key: itemKey, time: now };

    if (!product.stock || product.stock <= 0) {
      addToast(
        'Producto sin stock',
        `"${product.name.slice(0, 35)}..." no cuenta con unidades disponibles actualmente.`,
        'error'
      );
      return false;
    }

    const existing = cart.find((item) => String(item.product.id) === String(product.id));
    if (existing && existing.quantity + quantity > product.stock) {
      addToast(
        'Límite de Stock',
        `Solo disponemos de ${product.stock} unidades de este producto.`,
        'warning'
      );
      return false;
    }

    const runMutation = async (): Promise<boolean> => {
      try {
        let activeCartId = cartIdRef.current;
        if (!activeCartId) {
          const created = await cartApi.getOrCreateCart();
          activeCartId = created.id;
          cartIdRef.current = activeCartId;
          setCartId(activeCartId);
        }

        let updatedSummary: CartSummaryDto;
        try {
          updatedSummary = await cartApi.addItem(activeCartId, {
            productId: String(product.id),
            quantity,
          });
        } catch (firstErr: any) {
          const errText = String(firstErr?.detail || firstErr?.message || '');
          // Si el carrito anterior fue convertido en un pedido reciente, crear uno activo nuevo y reintentar una vez
          if (errText.includes('not in ACTIVO status') || firstErr?.status === 404) {
            const recreated = await cartApi.getOrCreateCart();
            activeCartId = recreated.id;
            cartIdRef.current = activeCartId;
            setCartId(activeCartId);
            updatedSummary = await cartApi.addItem(activeCartId, {
              productId: String(product.id),
              quantity,
            });
          } else {
            throw firstErr;
          }
        }

        cartIdRef.current = updatedSummary.id;
        setCartId(updatedSummary.id);
        setCart((prev) => {
          const mergedPrev = prev.some((i) => String(i.product.id) === String(product.id))
            ? prev
            : [...prev, { product, quantity, selectedColor }];
          return mapServerCartToItems(updatedSummary, mergedPrev);
        });
        addToast(
          existing ? 'Carrito actualizado' : 'Agregado al carrito',
          existing
            ? `Se actualizó "${product.name.slice(0, 32)}..." en tu carrito.`
            : `"${product.name.slice(0, 35)}..." se guardó en tu carrito.`,
          'success'
        );
        return true;
      } catch (err: any) {
        const msg =
          err?.detail ||
          err?.response?.data?.message ||
          err?.message ||
          'No se pudo agregar el producto al carrito.';
        addToast('No se pudo agregar', Array.isArray(msg) ? msg.join('. ') : String(msg), 'error');
        refreshCart();
        return false;
      }
    };

    const queued = cartMutationQueueRef.current.then(runMutation, runMutation);
    cartMutationQueueRef.current = queued.then(() => undefined, () => undefined);
    return queued;
  };

  // Wrapper síncrono compatible con botones existentes
  const addToCart = (product: Product, quantity = 1, selectedColor?: string): boolean => {
    if (!isAuthenticated) {
      void addToCartAsync(product, quantity, selectedColor);
      return false;
    }
    if (!product.stock || product.stock <= 0) {
      void addToCartAsync(product, quantity, selectedColor);
      return false;
    }
    const existing = cart.find((item) => String(item.product.id) === String(product.id));
    if (existing && existing.quantity + quantity > product.stock) {
      void addToCartAsync(product, quantity, selectedColor);
      return false;
    }
    void addToCartAsync(product, quantity, selectedColor);
    return true;
  };

  const removeFromCart = (productId: string) => {
    if (!isAuthenticated) return;
    const target = cart.find((i) => String(i.product.id) === String(productId));
    if (!target) return;

    const runMutation = async () => {
      try {
        let activeCartId = cartIdRef.current;
        let targetItemId = target.cartItemId;
        if (!activeCartId || !targetItemId) {
          const fresh = await cartApi.getOrCreateCart();
          activeCartId = fresh.id;
          cartIdRef.current = activeCartId;
          targetItemId = fresh.items.find((it) => String(it.productId) === String(productId))?.id;
        }
        if (activeCartId && targetItemId) {
          const updatedSummary = await cartApi.removeItem(activeCartId, targetItemId);
          cartIdRef.current = updatedSummary.id;
          setCartId(updatedSummary.id);
          setCart((prev) => mapServerCartToItems(updatedSummary, prev));
        } else {
          setCart((prev) => prev.filter((i) => String(i.product.id) !== String(productId)));
        }
        addToast(
          'Producto removido',
          `"${target.product.name.slice(0, 30)}..." fue quitado del carrito.`,
          'info'
        );
      } catch (err: any) {
        addToast('Error al quitar producto', err?.detail || err?.message || 'Intenta nuevamente.', 'error');
        refreshCart();
      }
    };

    cartMutationQueueRef.current = cartMutationQueueRef.current.then(runMutation, runMutation);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (!isAuthenticated) return;
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const target = cart.find((i) => String(i.product.id) === String(productId));
    if (!target) return;

    const maxStock = target.product.stock ?? 0;
    if (maxStock > 0 && quantity > maxStock) {
      addToast('Límite de stock', `Solo disponemos de ${maxStock} unidades en stock.`, 'warning');
      return;
    }

    const runMutation = async () => {
      try {
        let activeCartId = cartIdRef.current;
        let targetItemId = target.cartItemId;
        if (!activeCartId || !targetItemId) {
          const fresh = await cartApi.getOrCreateCart();
          activeCartId = fresh.id;
          cartIdRef.current = activeCartId;
          targetItemId = fresh.items.find((it) => String(it.productId) === String(productId))?.id;
        }
        if (activeCartId && targetItemId) {
          const updatedSummary = await cartApi.updateItem(activeCartId, targetItemId, { quantity });
          cartIdRef.current = updatedSummary.id;
          setCartId(updatedSummary.id);
          setCart((prev) => mapServerCartToItems(updatedSummary, prev));
        }
      } catch (err: any) {
        const msg = err?.detail || err?.response?.data?.message || err?.message || 'No se pudo actualizar la cantidad.';
        addToast('Error de inventario', Array.isArray(msg) ? msg.join('. ') : String(msg), 'error');
        refreshCart();
      }
    };

    cartMutationQueueRef.current = cartMutationQueueRef.current.then(runMutation, runMutation);
  };

  const clearCart = (syncBackend = false) => {
    const currentItems = [...cart];
    const currentCartId = cartIdRef.current;

    setCart([]);
    setCouponCode(null);
    setCouponDiscountRate(0);

    if (syncBackend && isAuthenticated && currentCartId && currentItems.length > 0) {
      const runMutation = async () => {
        try {
          for (const it of currentItems) {
            if (it.cartItemId) {
              await cartApi.removeItem(currentCartId, it.cartItemId);
            }
          }
        } catch {}
        await refreshCart();
      };
      cartMutationQueueRef.current = cartMutationQueueRef.current.then(runMutation, runMutation);
    } else if (!syncBackend && isAuthenticated) {
      // Tras completar un pedido, el backend ya marcó el carrito anterior como CONVERTIDO:
      // limpiar referencia del carrito anterior y sincronizar un carrito ACTIVO nuevo en BD (deduplicado)
      cartIdRef.current = null;
      setCartId(null);
      void refreshCart();
    }
  };

  const toggleWishlist = (productId: string) => {
    if (!isAuthenticated) {
      addToast(
        'Inicia sesión',
        'Inicia sesión con tu cuenta de cliente para guardar favoritos.',
        'warning'
      );
      setActiveView('login');
      return;
    }

    const exists = wishlist.includes(productId);
    if (exists) {
      setWishlist((prev) => prev.filter((id) => id !== productId));
      cartApi
        .removeFavorite(productId)
        .then(() => addToast('Favorito removido', 'Producto retirado de tu lista de deseos.', 'info'))
        .catch(() => setWishlist((prev) => [...prev, productId]));
    } else {
      setWishlist((prev) => [...prev, productId]);
      cartApi
        .addFavorite(productId)
        .then(() => addToast('Guardado en favoritos', 'Producto guardado en tu cuenta.', 'success'))
        .catch(() => setWishlist((prev) => prev.filter((id) => id !== productId)));
    }
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const navigateTo = (
    view: ViewMode,
    options?: { productId?: string; category?: string; subCategory?: string; query?: string }
  ) => {
    if ((view === 'cart' || view === 'checkout') && !isAuthenticated) {
      addToast(
        'Inicio de sesión requerido',
        'Debes iniciar sesión con tu cuenta de cliente para acceder al carrito o realizar compras.',
        'warning'
      );
      setActiveView('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if ((view === 'cart' || view === 'checkout') && isAuthenticated) {
      refreshCart();
    }
    setActiveView(view);
    if (typeof window !== 'undefined') {
      const targetPath =
        view === 'product-detail' && options?.productId
          ? `/producto/${encodeURIComponent(options.productId)}`
          : VIEW_PATHS[view] || '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ view, productId: options?.productId }, '', targetPath);
      }
    }
    if (options?.productId) setSelectedProductId(options.productId);
    if (options?.category !== undefined || options?.subCategory !== undefined || options?.query !== undefined) {
      if (options?.category !== undefined) setSelectedCategory(options.category);
      if (options?.query !== undefined) setSearchQuery(options.query);
      setFilterStateState((prev) => ({
        ...prev,
        ...(options?.category !== undefined ? { category: options.category, subCategory: options?.subCategory ?? 'all' } : {}),
        ...(options?.subCategory !== undefined ? { subCategory: options.subCategory } : {}),
        ...(options?.query !== undefined ? { searchQuery: options.query } : {}),
      }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setFilterState = (updates: Partial<FilterState>) => {
    setFilterStateState((prev) => ({ ...prev, ...updates }));
  };

  const resetFilters = () => {
    setFilterStateState(initialFilters);
    setSearchQuery('');
  };

  const applyCoupon = async (code: string): Promise<{ success: boolean; message: string }> => {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      return { success: false, message: 'Ingresa un código de cupón válido.' };
    }
    try {
      const result = await categoryApi.validateCoupon(cleanCode, cartSubtotal);
      if (result?.isValid) {
        const pct = Number(result.discountPercentage || 0);
        setCouponCode(result.code || cleanCode);
        setCouponDiscountRate(pct / 100);
        addToast(
          `Cupón Aplicado (${pct}% OFF)`,
          `Se aplicó el cupón ${result.code || cleanCode} a tu compra.`,
          'success'
        );
        return {
          success: true,
          message: `Cupón ${result.code || cleanCode} (${pct}% de descuento) aplicado correctamente.`,
        };
      }
      return { success: false, message: 'El cupón ingresado no es válido o ha expirado.' };
    } catch (err: any) {
      const msg =
        err?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'Cupón inválido, expirado o no cumple el monto mínimo de compra.';
      const readable = Array.isArray(msg) ? msg.join('. ') : String(msg);
      return { success: false, message: readable };
    }
  };

  const removeCoupon = () => {
    setCouponCode(null);
    setCouponDiscountRate(0);
    addToast('Cupón removido', 'Se ha retirado el código promocional.', 'info');
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__SHOP__ = {
        cartId,
        cart,
        refreshCart,
        addToCart,
        clearCart,
        navigateTo,
        addToast
      };
    }
  }, [cartId, cart, activeView, refreshCart]);

  return (
    <ShopContext.Provider
      value={{
        cartId,
        cart,
        isCartLoading,
        refreshCart,
        addToCart,
        addToCartAsync,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        cartDiscount,
        cartShipping,
        cartTotal,
        wishlist,
        toggleWishlist,
        isInWishlist,
        activeView,
        selectedProductId,
        selectedCategory,
        searchQuery,
        filterState,
        setFilterState,
        resetFilters,
        navigateTo,
        toasts,
        addToast,
        removeToast,
        couponCode,
        couponDiscountAmount,
        applyCoupon,
        removeCoupon,
        completedOrder,
        setCompletedOrder,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        compareList,
        toggleCompare,
        clearCompare,
        isComparing,
        isCompareModalOpen,
        setIsCompareModalOpen,
        quickViewProduct,
        setQuickViewProduct
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};
