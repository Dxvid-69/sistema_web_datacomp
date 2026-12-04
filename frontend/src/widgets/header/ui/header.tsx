import React, { useState, useRef, useEffect } from 'react';
import { useShop } from '@/context/ShopContext';
import { useAuth } from '@/context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { productPublicQueries } from '@/entities/product/api/public/product-public.queries';
import { mapBackendProductToUiProduct } from '@/entities/product/lib/product.mapper';
import { categoryApi } from '@/entities/category/api/category.api';
import { DataCompLogo } from '@/shared/ui';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  Heart,
  Package,
  LogOut,
  LogIn,
  UserPlus,
  ShieldCheck,
  Building2,
  HelpCircle,
  Truck
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    cartCount,
    cartSubtotal,
    wishlist,
    navigateTo,
    setIsCartDrawerOpen,
    setFilterState
  } = useShop();

  const {
    user,
    isAuthenticated,
    logout
  } = useAuth();

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [localSearch, setLocalSearch] = useState('');
  const [activeMegaMenu, setActiveMegaMenu] = useState<'categorias' | 'gaming' | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isB2BOpen, setIsB2BOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const megaMenuTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMouseEnterMenu = (menuKey: 'categorias' | 'gaming') => {
    if (megaMenuTimeoutRef.current) clearTimeout(megaMenuTimeoutRef.current);
    setActiveMegaMenu(menuKey);
  };

  const handleMouseLeaveMenu = () => {
    megaMenuTimeoutRef.current = setTimeout(() => {
      setActiveMegaMenu(null);
    }, 150);
  };

  const popularSearches = [
    'Laptop ASUS ROG',
    'RTX 5070',
    'Samsung Odyssey OLED G5',
    'SSD 2TB NVMe',
    'Kingston FURY 32GB',
    'Logitech Superlight 2'
  ];

  const { data: searchResponse } = useQuery({
    ...productPublicQueries.list({ search: localSearch.trim(), limit: 5 }),
    enabled: localSearch.trim().length >= 2,
  });

  const { data: liveCategories = [] } = useQuery({
    queryKey: ['categories', 'list'],
    queryFn: () => categoryApi.listCategories(),
    staleTime: 5 * 60 * 1000,
  });

  const { data: liveSubcategories = [] } = useQuery({
    queryKey: ['subcategories', 'list'],
    queryFn: () => categoryApi.listAllSubcategories(),
    staleTime: 5 * 60 * 1000,
  });

  const subcategoriesByCategory = liveSubcategories.reduce<Record<string, typeof liveSubcategories>>((acc, sub) => {
    const key = sub.categoryId || 'otros';
    if (!acc[key]) acc[key] = [];
    acc[key].push(sub);
    return acc;
  }, {});

  const matchingProducts = (searchResponse?.data || []).map(mapBackendProductToUiProduct);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (localSearch.trim()) {
      navigateTo('catalog', { query: localSearch.trim() });
      setIsSearchFocused(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setLocalSearch(suggestion);
    navigateTo('catalog', { query: suggestion });
    setIsSearchFocused(false);
  };

  const handleSelectProduct = (productId: string) => {
    navigateTo('product-detail', { productId });
    setIsSearchFocused(false);
  };

  const handleMegaItemClick = (categorySlug?: string, subCategorySlug?: string, query?: string) => {
    setActiveMegaMenu(null);
    if (categorySlug || subCategorySlug) {
      navigateTo('catalog', { category: categorySlug, subCategory: subCategorySlug });
    } else if (query) {
      navigateTo('catalog', { query });
    } else {
      navigateTo('catalog');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200/90 shadow-xs">
      {/* 1. Top Announcement Bar */}
      <div className="bg-[#09090B] text-slate-300 text-[11px] py-1.5 px-4 hidden sm:block border-b border-zinc-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5 text-slate-200 font-medium">
              <Truck className="w-3.5 h-3.5 text-[#FF3B1E]" />
              <span>Despachos asegurados con Shalom y Recojo en Tienda</span>
            </span>
            <span className="flex items-center gap-1.5 text-slate-200 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#FF3B1E]" />
              <span>Garantía oficial directa</span>
            </span>
          </div>

          <div className="flex items-center gap-5 text-slate-300">
            {/* Ayuda Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsHelpOpen(!isHelpOpen)}
                className="hover:text-white transition-colors flex items-center gap-1 cursor-pointer font-medium"
              >
                <HelpCircle className="w-3 h-3 text-zinc-400" />
                <span>Ayuda</span>
              </button>

              <AnimatePresence>
                {isHelpOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="absolute right-0 mt-2 w-64 bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-200 p-3.5 z-50 text-xs"
                  >
                    <p className="font-bold text-slate-900 mb-2">Centro de Asistencia</p>
                    <div className="space-y-1 text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          setIsHelpOpen(false);
                          navigateTo('account');
                        }}
                        className="w-full text-left p-1.5 hover:bg-slate-50 rounded-lg text-slate-700 flex items-center justify-between cursor-pointer"
                      >
                        <span>Seguimiento de Compras</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsHelpOpen(false);
                          navigateTo('catalog');
                        }}
                        className="w-full text-left p-1.5 hover:bg-slate-50 rounded-lg text-slate-700 flex items-center justify-between cursor-pointer"
                      >
                        <span>Catálogo de Productos</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Venta para empresas */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsB2BOpen(!isB2BOpen)}
                className="hover:text-white transition-colors flex items-center gap-1 cursor-pointer font-medium"
              >
                <Building2 className="w-3 h-3 text-zinc-400" />
                <span>Venta para empresas</span>
              </button>

              <AnimatePresence>
                {isB2BOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="absolute right-0 mt-2 w-72 bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-200 p-3.5 z-50 text-xs"
                  >
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                      <span className="font-bold text-slate-900 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#09090B]" />
                        División B2B & Corporativo
                      </span>
                      <span className="text-[10px] bg-red-50 text-[#FF3B1E] border border-red-200 font-bold px-1.5 py-0.5 rounded">
                        RUC 20
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mb-2">
                      Cotizaciones personalizadas para empresas y facturación electrónica SUNAT inmediata.
                    </p>
                    <div className="bg-slate-50 p-2 rounded-xl text-[11px] space-y-1 text-slate-600">
                      <p><strong>Email:</strong> corporativo@datacomp.pe</p>
                      <p><strong>Teléfono:</strong> (01) 480-9210</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 md:gap-8">
        {/* Brand Logo & Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-slate-700 hover:text-[#FF3B1E] rounded-lg transition-colors cursor-pointer"
            aria-label="Abrir menú"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            onClick={() => navigateTo('home')}
            className="text-left transition-opacity hover:opacity-95 cursor-pointer"
          >
            <DataCompLogo size="md" variant="dark" />
          </button>
        </div>

        {/* Center Search Bar with Pill background (Desktop Only) */}
        <div ref={searchContainerRef} className="hidden md:block flex-1 max-w-2xl relative">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              placeholder="Buscar por equipo, modelo o componente..."
              className="w-full pl-11 pr-24 py-2.5 text-xs sm:text-sm font-medium bg-zinc-100/80 hover:bg-zinc-200/60 focus:bg-white border border-transparent focus:border-zinc-400 rounded-full outline-none transition-all placeholder:text-slate-400 text-slate-800"
            />
            <button
              type="submit"
              className="absolute right-1.5 bg-[#09090B] hover:bg-[#18181B] text-white px-5 py-1.5 rounded-full font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              Buscar
            </button>
          </form>

          {/* Autocomplete Dropdown */}
          <AnimatePresence>
            {isSearchFocused && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-200 py-3 z-50 text-slate-800"
              >
                {matchingProducts.length > 0 && (
                  <div className="mb-3">
                    <div className="px-4 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Coincidencias en catálogo
                    </div>
                    <div className="divide-y divide-slate-100">
                      {matchingProducts.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectProduct(p.id)}
                          className="w-full text-left px-4 py-2 hover:bg-zinc-100 flex items-center justify-between gap-3 group transition-colors cursor-pointer"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-800 group-hover:text-[#FF3B1E] truncate">
                              {p.name}
                            </p>
                            <span className="text-[10px] text-slate-400">{p.brand} · SKU: {p.sku}</span>
                          </div>
                          <span className="text-xs font-bold text-[#09090B] tabular-nums shrink-0">
                            S/ {p.price.toLocaleString()}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="px-4 pt-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-[#09090B]" />
                    Búsquedas frecuentes
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {popularSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => handleSuggestionClick(term)}
                        className="text-[11px] bg-slate-100 hover:bg-zinc-100 hover:text-[#FF3B1E] text-slate-700 px-2.5 py-1 rounded-lg transition-colors font-medium cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Actions: User Greeting, Favoritos & Cart Button */}
        <div className="flex items-center gap-3 sm:gap-6 shrink-0">
          {/* User Account / Greeting */}
          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2 text-xs font-semibold text-slate-800 hover:text-[#FF3B1E] transition-colors cursor-pointer"
            >
              <User className="w-4 h-4 text-slate-600" />
              <div className="hidden sm:block text-left text-xs leading-tight">
                <span className="block text-[10px] text-slate-400">
                  {isAuthenticated && user ? 'Hola,' : 'Bienvenido,'}
                </span>
                <span className="font-bold text-slate-900">
                  {isAuthenticated && user ? user.firstName : 'Iniciar sesión'}
                </span>
              </div>
            </button>

            <AnimatePresence>
              {isUserMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 text-xs text-slate-800"
                >
                  {isAuthenticated && user ? (
                    <>
                      <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                        <p className="font-bold text-slate-900 truncate">{user.name}</p>
                        <p className="text-slate-400 text-[11px] truncate">{user.email}</p>
                      </div>
                      <div className="py-1">
                        <button
                          onClick={() => {
                            navigateTo('account');
                            setIsUserMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-zinc-100 text-slate-700 flex items-center gap-2 cursor-pointer"
                        >
                          <Package className="w-3.5 h-3.5 text-slate-400" />
                          <span>Mis Pedidos</span>
                        </button>
                      </div>
                      <div className="pt-1 border-t border-slate-100">
                        <button
                          onClick={() => {
                            logout();
                            setIsUserMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-rose-50 text-rose-600 flex items-center gap-2 font-medium cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Cerrar Sesión</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="p-3 space-y-2">
                      <p className="font-bold text-slate-900 text-xs">Acceso a DataComp</p>
                      <button
                        onClick={() => {
                          navigateTo('login');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full bg-[#09090B] hover:bg-[#18181B] text-white font-bold text-xs py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Iniciar Sesión</span>
                      </button>
                      <button
                        onClick={() => {
                          navigateTo('register');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Registrarse</span>
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Favoritos with Red Count Badge (only when > 0) */}
          <button
            onClick={() => {
              setFilterState({ onSaleOnly: false });
              navigateTo('catalog');
            }}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 hover:text-[#FF3B1E] transition-colors relative cursor-pointer"
          >
            <div className="relative">
              <Heart className="w-4 h-4 text-slate-700" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[14px] h-3.5 px-0.5 bg-[#FF3B1E] text-white text-[9px] font-black rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </div>
            <span className="hidden lg:inline ml-1 font-medium">Favoritos</span>
          </button>

          {/* Cart Pill Button (Visible solo para usuarios autenticados) */}
          {isAuthenticated && user && (
            <div className="relative">
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-1 z-10 min-w-[16px] h-4 px-1 bg-[#FF3B1E] text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-xs pointer-events-none">
                  {cartCount}
                </span>
              )}

              <button
                onClick={() => setIsCartDrawerOpen(true)}
                className="flex items-center gap-1.5 bg-[#09090B] hover:bg-[#18181B] text-white p-2.5 sm:px-4 sm:py-2 rounded-full transition-all shadow-xs cursor-pointer group"
                aria-label="Carrito de compras"
              >
                <ShoppingCart className="w-4 h-4 transition-transform group-hover:scale-105" />
                <span className="hidden sm:inline text-xs font-bold tabular-nums">
                  S/ {cartSubtotal.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2b. Full-Width Search Bar Row (Mobile Only) */}
      <div className="md:hidden px-4 pb-3 pt-0.5 bg-white border-b border-slate-100">
        <form onSubmit={handleSearchSubmit} className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Buscar por equipo, modelo o componente..."
            className="w-full pl-10 pr-20 py-2 text-xs font-medium bg-zinc-100 border border-slate-200/80 rounded-full outline-none focus:bg-white focus:border-zinc-500"
          />
          <button
            type="submit"
            className="absolute right-1 bg-[#09090B] hover:bg-[#18181B] text-white px-3.5 py-1 rounded-full font-bold text-xs shadow-xs"
          >
            Buscar
          </button>
        </form>
      </div>

      {/* 3. Secondary Navigation Bar with HOVER MEGA-MENU (Matches Image 1) */}
      <div
        className="bg-white border-t border-slate-100 hidden md:block relative"
        onMouseLeave={handleMouseLeaveMenu}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between text-xs py-2.5">
          <nav className="flex items-center gap-7 text-slate-800 font-semibold">
            {/* Categorias Hover Link */}
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnterMenu('categorias')}
            >
              <button
                type="button"
                onClick={() => navigateTo('catalog')}
                className={`flex items-center gap-1 transition-colors cursor-pointer py-1 ${
                  activeMegaMenu === 'categorias' ? 'text-[#FF3B1E] font-black' : 'hover:text-[#FF3B1E]'
                }`}
              >
                <span>Categorías</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    activeMegaMenu === 'categorias' ? 'rotate-180 text-[#FF3B1E]' : 'text-slate-400'
                  }`}
                />
              </button>
            </div>

            {/* Gaming Y Streaming Hover Link */}
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnterMenu('gaming')}
            >
              <button
                type="button"
                onClick={() => handleMegaItemClick(undefined, undefined, 'gamer')}
                className={`flex items-center gap-1 transition-colors cursor-pointer py-1 ${
                  activeMegaMenu === 'gaming' ? 'text-[#FF3B1E] font-black' : 'hover:text-[#FF3B1E]'
                }`}
              >
                <span>Gaming Y Streaming</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    activeMegaMenu === 'gaming' ? 'rotate-180 text-[#FF3B1E]' : 'text-slate-400'
                  }`}
                />
              </button>
            </div>

            {/* Pc Gamer */}
            <button
              onClick={() => handleMegaItemClick('computadoras', 'computadoras-gamer')}
              className="hover:text-[#FF3B1E] transition-colors cursor-pointer py-1"
            >
              Pc Gamer
            </button>

            {/* Tienda */}
            <button
              onClick={() => navigateTo('catalog')}
              className="hover:text-[#FF3B1E] transition-colors cursor-pointer py-1"
            >
              Tienda
            </button>

            {/* Contáctanos */}
            <button
              onClick={() => {
                const footer = document.querySelector('footer');
                if (footer) footer.scrollIntoView({ behavior: 'smooth' });
                else navigateTo('home');
              }}
              className="hover:text-[#FF3B1E] transition-colors cursor-pointer py-1"
            >
              Contáctanos
            </button>

            {/* Nosotros */}
            <button
              onClick={() => navigateTo('home')}
              className="hover:text-[#FF3B1E] transition-colors cursor-pointer py-1"
            >
              Nosotros
            </button>
          </nav>

          {/* Right Highlight: Ofertas del Mes */}
          <button
            onClick={() => {
              setFilterState({ onSaleOnly: true });
              navigateTo('catalog');
            }}
            className="text-[#FF3B1E] hover:text-[#DC2626] font-extrabold transition-colors cursor-pointer"
          >
            Ofertas del mes
          </button>
        </div>

        {/* MEGA-MENU DROPDOWN CONTAINER (Matches Image 1) */}
        <AnimatePresence>
          {activeMegaMenu && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="absolute top-full left-0 right-0 bg-white border-t border-b border-slate-200/90 shadow-xl z-50 py-8"
              onMouseEnter={() => {
                if (megaMenuTimeoutRef.current) clearTimeout(megaMenuTimeoutRef.current);
              }}
              onMouseLeave={handleMouseLeaveMenu}
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6">
                {activeMegaMenu === 'categorias' && (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                    {liveCategories.map((cat) => {
                      const subs = subcategoriesByCategory[cat.id] || [];
                      return (
                        <div key={cat.id} className="space-y-3">
                          <button
                            type="button"
                            onClick={() => handleMegaItemClick(cat.name)}
                            className="font-black text-slate-900 hover:text-[#FF3B1E] text-xs tracking-wider uppercase text-left cursor-pointer transition-colors"
                          >
                            {cat.name}
                          </button>
                          <ul className="space-y-2 text-xs text-slate-500 font-medium">
                            {subs.map((sub) => (
                              <li key={sub.id}>
                                <button
                                  type="button"
                                  onClick={() => handleMegaItemClick(cat.name, sub.name)}
                                  className="hover:text-[#FF3B1E] hover:font-bold transition-all text-left block cursor-pointer"
                                >
                                  {sub.name}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}

                {activeMegaMenu === 'gaming' && (
                  <div className="grid grid-cols-4 gap-8">
                    <div className="space-y-3">
                      <h4 className="font-black text-slate-900 text-xs tracking-wider uppercase">
                        EQUIPOS GAMER
                      </h4>
                      <ul className="space-y-2.5 text-xs text-slate-500 font-medium">
                        <li>
                          <button
                            type="button"
                            onClick={() => handleMegaItemClick('laptops', 'laptops-gamer')}
                            className="hover:text-[#FF3B1E] hover:font-bold transition-all text-left block cursor-pointer"
                          >
                            Laptops Gamer
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() => handleMegaItemClick('computadoras', 'computadoras-gamer')}
                            className="hover:text-[#FF3B1E] hover:font-bold transition-all text-left block cursor-pointer"
                          >
                            Computadoras Gamer
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() => handleMegaItemClick('perifericos', 'monitores')}
                            className="hover:text-[#FF3B1E] hover:font-bold transition-all text-left block cursor-pointer"
                          >
                            Monitores Gaming & OLED
                          </button>
                        </li>
                      </ul>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-black text-slate-900 text-xs tracking-wider uppercase">
                        PERIFÉRICOS PRO
                      </h4>
                      <ul className="space-y-2.5 text-xs text-slate-500 font-medium">
                        <li>
                          <button
                            type="button"
                            onClick={() => handleMegaItemClick('perifericos', 'audifonos')}
                            className="hover:text-[#FF3B1E] hover:font-bold transition-all text-left block cursor-pointer"
                          >
                            Audífonos Gamer
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() => handleMegaItemClick('perifericos', 'teclados')}
                            className="hover:text-[#FF3B1E] hover:font-bold transition-all text-left block cursor-pointer"
                          >
                            Teclados Mecánicos
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() => handleMegaItemClick('perifericos', 'mouse')}
                            className="hover:text-[#FF3B1E] hover:font-bold transition-all text-left block cursor-pointer"
                          >
                            Mouse Esports
                          </button>
                        </li>
                      </ul>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-black text-slate-900 text-xs tracking-wider uppercase">
                        COMPONENTES CLAVE
                      </h4>
                      <ul className="space-y-2.5 text-xs text-slate-500 font-medium">
                        <li>
                          <button
                            type="button"
                            onClick={() => handleMegaItemClick('componentes', 'tarjetas-de-video')}
                            className="hover:text-[#FF3B1E] hover:font-bold transition-all text-left block cursor-pointer"
                          >
                            Tarjetas de Video RTX / RX
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() => handleMegaItemClick('componentes', 'procesadores')}
                            className="hover:text-[#FF3B1E] hover:font-bold transition-all text-left block cursor-pointer"
                          >
                            Procesadores Ryzen & Intel
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() => handleMegaItemClick('componentes', 'memorias-ram')}
                            className="hover:text-[#FF3B1E] hover:font-bold transition-all text-left block cursor-pointer"
                          >
                            Memorias RAM DDR5
                          </button>
                        </li>
                      </ul>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-black text-slate-900 text-xs tracking-wider uppercase">
                        GARANTÍA Y CONFIANZA
                      </h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        Hardware 100% original, nuevo y sellado con soporte oficial y garantía nacional directa de fábrica.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveMegaMenu(null);
                          navigateTo('catalog');
                        }}
                        className="text-xs font-bold text-[#FF3B1E] hover:underline block pt-1 cursor-pointer"
                      >
                        Explorar Catálogo Completo →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. Mobile Category Bar */}
      <div className="md:hidden bg-slate-50 border-t border-slate-200/80 px-3 py-2 overflow-x-auto no-scrollbar flex items-center gap-2">
        <button
          onClick={() => {
            setFilterState({ onSaleOnly: true });
            navigateTo('catalog');
          }}
          className="shrink-0 px-3 py-1 bg-[#FFEFEA] text-[#FF3B1E] font-bold text-xs rounded-full border border-orange-200"
        >
          Ofertas
        </button>
        {liveCategories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => navigateTo('catalog', { category: cat.name })}
            className="shrink-0 px-3 py-1 bg-white text-slate-700 text-xs font-medium rounded-full border border-slate-200"
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Mobile Slide-Over Drawer Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />

            {/* Slide-out Drawer Panel */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 280 }}
              className="relative w-4/5 max-w-xs h-full bg-[#09090B] text-white shadow-2xl flex flex-col z-10 border-r border-zinc-800"
            >
              {/* Drawer Header */}
              <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
                <button
                  onClick={() => {
                    navigateTo('home');
                    setIsMobileMenuOpen(false);
                  }}
                  className="cursor-pointer"
                >
                  <DataCompLogo size="sm" variant="light" />
                </button>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 rounded-full bg-white/10 text-slate-300 hover:text-white hover:bg-white/20 transition-colors"
                  aria-label="Cerrar menú"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Content - Scrollable */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* User Status Bar */}
                {isAuthenticated && user ? (
                  <div className="bg-white/5 border border-zinc-800 p-3 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#FF3B1E] to-[#DC2626] flex items-center justify-center font-bold text-sm text-white">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white truncate max-w-[130px]">{user.name}</p>
                        <p className="text-[10px] text-zinc-400/80 truncate max-w-[130px]">{user.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        setIsMobileMenuOpen(false);
                      }}
                      className="p-1.5 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                      title="Cerrar Sesión"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        navigateTo('login');
                        setIsMobileMenuOpen(false);
                      }}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 bg-[#FF3B1E] hover:bg-[#E03016] text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Ingresar</span>
                    </button>
                    <button
                      onClick={() => {
                        navigateTo('register');
                        setIsMobileMenuOpen(false);
                      }}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/10 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Registro</span>
                    </button>
                  </div>
                )}

                {/* Primary Navigation Links */}
                <div className="space-y-1">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF3B1E]/80 px-2 mb-1.5">
                    Navegación
                  </p>
                  <button
                    onClick={() => {
                      navigateTo('home');
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-white hover:bg-white/10 transition-colors text-left cursor-pointer"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#FF3B1E]" />
                    <span>Inicio</span>
                  </button>
                  <button
                    onClick={() => {
                      navigateTo('catalog');
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-white hover:bg-white/10 transition-colors text-left cursor-pointer"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#FF3B1E]" />
                    <span>Catálogo de Productos</span>
                  </button>
                  <button
                    onClick={() => {
                      setFilterState({ onSaleOnly: true });
                      navigateTo('catalog');
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-white hover:bg-white/10 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-amber-400" />
                      <span>Ofertas de la Semana</span>
                    </div>
                    <span className="bg-[#FF3B1E] text-white text-[9px] font-black px-1.5 py-0.5 rounded-md">
                      HOT
                    </span>
                  </button>
                </div>

                {/* Categorías Directas */}
                <div className="space-y-1 pt-2 border-t border-zinc-800">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF3B1E]/80 px-2 mb-1.5">
                    Categorías Principales
                  </p>
                  {liveCategories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        navigateTo('catalog', { category: cat.name });
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors text-left cursor-pointer"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>

                {/* Accesos de Usuario */}
                <div className="space-y-1 pt-2 border-t border-zinc-800">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF3B1E]/80 px-2 mb-1.5">
                    Mi Cuenta
                  </p>
                  <button
                    onClick={() => {
                      navigateTo('account');
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Package className="w-3.5 h-3.5 text-[#FF3B1E]" />
                      <span>Mis Pedidos & Garantías</span>
                    </span>
                  </button>
                  <button
                    onClick={() => {
                      navigateTo('catalog');
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Heart className="w-3.5 h-3.5 text-[#FF3B1E]" />
                      <span>Lista de Favoritos</span>
                    </span>
                    {wishlist.length > 0 && (
                      <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded-full font-bold">
                        {wishlist.length}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Drawer Footer with Support Info */}
              <div className="p-4 border-t border-zinc-800 bg-zinc-950/70 text-[11px] space-y-1.5 text-slate-400">
                <p className="font-bold text-slate-200">DataComp Perú · Asistencia</p>
                <p>Central: (01) 712-4000</p>
                <p>WhatsApp Ventas: +51 987 654 321</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
};
