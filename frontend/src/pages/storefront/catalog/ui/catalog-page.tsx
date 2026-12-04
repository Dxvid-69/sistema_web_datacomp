import React, { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useShop } from '@/context/ShopContext';
import { categoryApi } from '@/entities/category/api/category.api';
import { ProductCard } from '@/entities/product';
import { productPublicQueries } from '@/entities/product/api/public/product-public.queries';
import { mapBackendProductToUiProduct } from '@/entities/product/lib/product.mapper';
import { FilterPanel } from '@/features/catalog-filter';
import { ChevronRight, ChevronLeft, SlidersHorizontal, X } from 'lucide-react';
import { motion } from 'motion/react';

const PAGE_SIZE = 20;

export const CatalogView: React.FC = () => {
  const { filterState, setFilterState, resetFilters, navigateTo } = useShop();
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Reiniciar a página 1 cada vez que cambia cualquier filtro
  useEffect(() => {
    setCurrentPage(1);
  }, [
    filterState.category,
    filterState.subCategory,
    filterState.brand,
    filterState.minPrice,
    filterState.maxPrice,
    filterState.searchQuery,
    filterState.sortBy,
    filterState.inStockOnly,
    filterState.onSaleOnly,
  ]);

  const backendQuery = useMemo(() => ({
    category: filterState.category && filterState.category !== 'all' ? filterState.category : undefined,
    subcategory:
      filterState.subCategory && filterState.subCategory !== 'all'
        ? filterState.subCategory
        : undefined,
    brand: filterState.brand.length > 0 ? filterState.brand.join(',') : undefined,
    minPrice: filterState.minPrice > 0 ? filterState.minPrice : undefined,
    maxPrice: filterState.maxPrice < 15000 ? filterState.maxPrice : undefined,
    search: filterState.searchQuery.trim() || undefined,
    sort: filterState.sortBy && filterState.sortBy !== 'relevance' ? filterState.sortBy : undefined,
    inStock: filterState.inStockOnly ? 'true' : undefined,
    onSale: filterState.onSaleOnly ? 'true' : undefined,
    page: currentPage,
    limit: PAGE_SIZE,
  }), [filterState, currentPage]);

  const { data: remoteData, isLoading, isFetching } = useQuery(
    productPublicQueries.list(backendQuery)
  );

  const { data: categories = [] } = useQuery({
    queryKey: ['categories', 'list'],
    queryFn: () => categoryApi.listCategories(),
    staleTime: 5 * 60 * 1000,
  });

  const { data: subcategories = [] } = useQuery({
    queryKey: ['subcategories', 'list'],
    queryFn: () => categoryApi.listAllSubcategories(),
    staleTime: 5 * 60 * 1000,
  });

  const products = useMemo(() => {
    if (remoteData?.data && remoteData.data.length > 0) {
      return remoteData.data.map(mapBackendProductToUiProduct);
    }
    return [];
  }, [remoteData]);

  const totalItems = remoteData?.meta?.total ?? products.length;
  const totalPages = remoteData?.meta?.totalPages ?? Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const shouldPaginate = totalItems > PAGE_SIZE && totalPages > 1;

  const norm = (v: string) =>
    v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const activeCategoryObj = categories.find(
    (c) =>
      c.id === filterState.category ||
      c.name.toLowerCase() === filterState.category.toLowerCase() ||
      norm(c.name) === norm(filterState.category)
  );
  const activeSubcategoryObj = subcategories.find(
    (s) =>
      s.id === filterState.subCategory ||
      s.name.toLowerCase() === filterState.subCategory.toLowerCase() ||
      norm(s.name) === norm(filterState.subCategory)
  );

  const titleText = filterState.onSaleOnly
    ? 'Ofertas del mes'
    : activeSubcategoryObj
    ? activeSubcategoryObj.name
    : activeCategoryObj
    ? activeCategoryObj.name
    : filterState.searchQuery
    ? `Resultados para "${filterState.searchQuery}"`
    : 'Todos los Productos';

  const hasActiveFilters =
    (filterState.category && filterState.category !== 'all') ||
    (filterState.subCategory && filterState.subCategory !== 'all') ||
    filterState.brand.length > 0 ||
    filterState.minPrice > 0 ||
    filterState.maxPrice < 15000 ||
    filterState.inStockOnly ||
    filterState.onSaleOnly ||
    Boolean(filterState.searchQuery.trim());

  const handlePageChange = (page: number) => {
    const safePage = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(safePage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Ventana inteligente de números de página
  const pageNumbers = useMemo(() => {
    const pages: (number | 'ellipsis')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (currentPage > 3) pages.push('ellipsis');
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
    return pages;
  }, [currentPage, totalPages]);

  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(currentPage * PAGE_SIZE, totalItems);

  return (
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-4 flex-wrap">
        <button
          onClick={() => navigateTo('home')}
          className="hover:text-[#FF3B1E] cursor-pointer"
        >
          Inicio
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        {activeCategoryObj && activeSubcategoryObj ? (
          <>
            <button
              onClick={() => setFilterState({ category: activeCategoryObj.name, subCategory: 'all' })}
              className="hover:text-[#FF3B1E] cursor-pointer"
            >
              {activeCategoryObj.name}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-800 font-medium">{activeSubcategoryObj.name}</span>
          </>
        ) : (
          <span className="text-slate-800 font-medium">{titleText}</span>
        )}
      </nav>

      {/* Title & Sorting Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 mb-4">
        <div>
          <div className="w-7 h-1 bg-[#FF3B1E] rounded-full mb-2.5" />
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Catálogo <span className="text-[#FF3B1E]">{titleText}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {totalItems > 0
              ? `Mostrando ${startItem}–${endItem} de ${totalItems} productos disponibles con garantía oficial`
              : '0 productos encontrados con los filtros seleccionados'}
          </p>
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-zinc-100 text-[#09090B] border border-zinc-300"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filtros</span>
          </button>

          <span className="text-xs text-slate-500 font-medium">Ordenar por:</span>
          <select
            value={filterState.sortBy}
            onChange={(e) => setFilterState({ sortBy: e.target.value as any })}
            className="bg-white border border-slate-200 text-slate-800 rounded-lg px-3 py-1.5 text-xs font-semibold outline-none focus:border-[#09090B] cursor-pointer shadow-2xs"
          >
            <option value="relevance">Más relevantes</option>
            <option value="price-asc">Menor precio</option>
            <option value="price-desc">Mayor precio</option>
            <option value="newest">Más recientes</option>
          </select>
        </div>
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex items-center flex-wrap gap-2 mb-6 text-xs">
          {activeCategoryObj && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 text-[#09090B] font-semibold border border-zinc-300/60">
              <span>Categoría: {activeCategoryObj.name}</span>
              <button
                onClick={() => setFilterState({ category: 'all', subCategory: 'all' })}
                className="hover:text-red-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
          {activeSubcategoryObj && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 text-[#09090B] font-semibold border border-zinc-300/60">
              <span>Subcategoría: {activeSubcategoryObj.name}</span>
              <button
                onClick={() => setFilterState({ subCategory: 'all' })}
                className="hover:text-red-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
          {filterState.brand.map((b) => (
            <span
              key={b}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 text-[#09090B] font-semibold border border-zinc-300/60"
            >
              <span>Marca: {b}</span>
              <button
                onClick={() => setFilterState({ brand: filterState.brand.filter((item) => item !== b) })}
                className="hover:text-red-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
          {filterState.inStockOnly && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
              <span>En stock</span>
              <button
                onClick={() => setFilterState({ inStockOnly: false })}
                className="hover:text-red-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
          {filterState.onSaleOnly && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-[#FF3B1E] font-semibold border border-red-200">
              <span>En oferta</span>
              <button
                onClick={() => setFilterState({ onSaleOnly: false })}
                className="hover:text-red-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
          {filterState.searchQuery.trim() && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 text-[#09090B] font-semibold border border-zinc-300/60">
              <span>Búsqueda: &quot;{filterState.searchQuery.trim()}&quot;</span>
              <button
                onClick={() => setFilterState({ searchQuery: '' })}
                className="hover:text-red-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
          <button
            onClick={resetFilters}
            className="text-xs text-slate-500 hover:text-[#FF3B1E] font-semibold underline cursor-pointer ml-1"
          >
            Limpiar filtros
          </button>
        </div>
      )}

      {/* Main Catalog 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left Filter Sidebar */}
        <div className="hidden lg:block lg:col-span-1 sticky top-24">
          <FilterPanel />
        </div>

        {/* Mobile Filter Drawer */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 flex justify-end lg:hidden">
            <div className="w-full max-w-xs bg-white h-full overflow-y-auto p-4">
              <FilterPanel onCloseMobile={() => setIsMobileFilterOpen(false)} />
            </div>
          </div>
        )}

        {/* Right Product Grid (3 Columns) */}
        <div className="lg:col-span-3 space-y-8">
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl border border-slate-200 p-4 h-80 animate-pulse space-y-3"
                >
                  <div className="w-full h-36 bg-slate-100 rounded-xl" />
                  <div className="h-3 bg-slate-100 rounded w-1/3" />
                  <div className="h-4 bg-slate-100 rounded w-5/6" />
                  <div className="h-5 bg-slate-100 rounded w-1/2" />
                  <div className="h-9 bg-slate-100 rounded-md w-full mt-auto" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
              <h3 className="text-base font-bold text-slate-900">
                No encontramos productos con estos filtros
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Prueba relajando los filtros o restableciendo la búsqueda.
              </p>
              <button
                onClick={resetFilters}
                className="bg-[#09090B] hover:bg-[#18181B] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
              >
                Restablecer filtros
              </button>
            </div>
          ) : (
            <motion.div
              layout
              className={`grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5 transition-opacity ${
                isFetching ? 'opacity-70' : 'opacity-100'
              }`}
            >
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </motion.div>
          )}

          {/* Server-Driven Pagination (Rendered when total products > 20) */}
          {shouldPaginate && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-200">
              <p className="text-xs text-slate-500 font-medium">
                Página <span className="font-bold text-slate-900">{currentPage}</span> de{' '}
                <span className="font-bold text-slate-900">{totalPages}</span> ({totalItems} productos)
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className="w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold flex items-center justify-center transition-all cursor-pointer"
                  aria-label="Página anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {pageNumbers.map((page, idx) =>
                  page === 'ellipsis' ? (
                    <span key={`ellipsis-${idx}`} className="px-1.5 text-xs text-slate-400 font-bold">
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      type="button"
                      onClick={() => handlePageChange(page)}
                      className={`w-9 h-9 rounded-full text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                        currentPage === page
                          ? 'bg-[#09090B] text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                  className="w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold flex items-center justify-center transition-all cursor-pointer"
                  aria-label="Página siguiente"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
