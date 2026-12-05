import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useShop } from '@/context/ShopContext';
import { categoryApi } from '@/entities/category/api/category.api';
import { X } from 'lucide-react';

interface FilterPanelProps {
  onCloseMobile?: () => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({ onCloseMobile }) => {
  const { filterState, setFilterState } = useShop();

  const [minInput, setMinInput] = useState(filterState.minPrice > 0 ? String(filterState.minPrice) : '');
  const [maxInput, setMaxInput] = useState(filterState.maxPrice < 15000 ? String(filterState.maxPrice) : '');

  useEffect(() => {
    setMinInput(filterState.minPrice > 0 ? String(filterState.minPrice) : '');
    setMaxInput(filterState.maxPrice < 15000 ? String(filterState.maxPrice) : '');
  }, [filterState.minPrice, filterState.maxPrice]);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories', 'list'],
    queryFn: () => categoryApi.listCategories(),
    staleTime: 5 * 60 * 1000,
  });

  const activeCategorySlug =
    filterState.category && filterState.category !== 'all' ? filterState.category : undefined;

  const { data: subcategories = [] } = useQuery({
    queryKey: ['subcategories', 'list', activeCategorySlug || 'all'],
    queryFn: () => categoryApi.listAllSubcategories(activeCategorySlug),
    staleTime: 5 * 60 * 1000,
  });

  const { data: brands = [] } = useQuery({
    queryKey: ['brands', 'list'],
    queryFn: () => categoryApi.listBrands(),
    staleTime: 5 * 60 * 1000,
  });

  const handleCategoryToggle = (catName: string) => {
    if (filterState.category.toLowerCase() === catName.toLowerCase()) {
      setFilterState({ category: 'all', subCategory: 'all' });
    } else {
      setFilterState({ category: catName, subCategory: 'all' });
    }
  };

  const handleSubcategoryToggle = (subName: string, parentCategoryName?: string) => {
    if (filterState.subCategory.toLowerCase() === subName.toLowerCase()) {
      setFilterState({ subCategory: 'all' });
    } else {
      setFilterState({
        subCategory: subName,
        ...(parentCategoryName && filterState.category === 'all'
          ? { category: parentCategoryName }
          : {}),
      });
    }
  };

  const handleBrandToggle = (brandName: string) => {
    const current = filterState.brand;
    const exists = current.includes(brandName);
    const updated = exists ? current.filter((b) => b !== brandName) : [...current, brandName];
    setFilterState({ brand: updated });
  };

  const handleApplyPrice = () => {
    const min = minInput ? Math.max(0, Number(minInput)) : 0;
    const max = maxInput ? Math.max(min, Number(maxInput)) : 15000;
    setFilterState({ minPrice: min, maxPrice: max });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-6 shadow-2xs text-xs">
      {onCloseMobile && (
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 lg:hidden">
          <span className="font-bold text-slate-900">Filtros</span>
          <button onClick={onCloseMobile} className="p-1 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Categoría */}
      <div>
        <h4 className="font-bold text-slate-900 text-xs mb-3">Categoría</h4>
        <div className="space-y-1.5">
          {categories.map((cat) => {
            const isChecked =
              filterState.category.toLowerCase() === cat.name.toLowerCase() ||
              filterState.category === cat.id;
            return (
              <label
                key={cat.id}
                className="flex items-center gap-2.5 py-0.5 text-slate-600 hover:text-slate-900 cursor-pointer select-none leading-snug"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => handleCategoryToggle(cat.name)}
                  className="m-0 shrink-0 rounded border-slate-300 text-[#FF3B1E] focus:ring-[#FF3B1E] accent-[#09090B] w-4 h-4 cursor-pointer"
                />
                <span className={isChecked ? 'font-bold text-[#FF3B1E]' : ''}>{cat.name}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Subcategoría */}
      {subcategories.length > 0 && (
        <div className="pt-4 border-t border-slate-100">
          <h4 className="font-bold text-slate-900 text-xs mb-3">
            Subcategoría
          </h4>
          <div className="space-y-1.5 max-h-52 overflow-y-auto pr-2">
            {subcategories.map((sub) => {
              const isChecked =
                filterState.subCategory.toLowerCase() === sub.name.toLowerCase() ||
                filterState.subCategory === sub.id;
              return (
                <label
                  key={sub.id}
                  className="flex items-center gap-2.5 py-0.5 text-slate-600 hover:text-slate-900 cursor-pointer select-none leading-snug"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleSubcategoryToggle(sub.name, sub.categoryName)}
                    className="m-0 shrink-0 rounded border-slate-300 text-[#FF3B1E] focus:ring-[#FF3B1E] accent-[#09090B] w-4 h-4 cursor-pointer"
                  />
                  <span className={isChecked ? 'font-bold text-[#FF3B1E]' : ''}>{sub.name}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Marca */}
      <div className="pt-4 border-t border-slate-100">
        <h4 className="font-bold text-slate-900 text-xs mb-3">Marca</h4>
        <div className="space-y-1.5 max-h-52 overflow-y-auto pr-2">
          {brands.map((brand) => {
            const isChecked = filterState.brand.includes(brand.name);
            return (
              <label
                key={brand.id}
                className="flex items-center gap-2.5 py-0.5 text-slate-600 hover:text-slate-900 cursor-pointer select-none leading-snug"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => handleBrandToggle(brand.name)}
                  className="m-0 shrink-0 rounded border-slate-300 text-[#FF3B1E] focus:ring-[#FF3B1E] accent-[#09090B] w-4 h-4 cursor-pointer"
                />
                <span className={isChecked ? 'font-bold text-[#FF3B1E]' : ''}>{brand.name}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Precio (S/) */}
      <div className="pt-4 border-t border-slate-100">
        <h4 className="font-bold text-slate-900 text-xs mb-3">Precio (S/)</h4>
        <div className="flex items-center gap-2 mb-3">
          <input
            type="number"
            min={0}
            placeholder="Min"
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:border-zinc-500 text-slate-800"
          />
          <span className="text-slate-400">-</span>
          <input
            type="number"
            min={0}
            placeholder="Max"
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:border-zinc-500 text-slate-800"
          />
        </div>
        <button
          type="button"
          onClick={handleApplyPrice}
          className="w-full py-1.5 border border-slate-300 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          Aplicar precio
        </button>
      </div>

      {/* Disponibilidad y Ofertas */}
      <div className="pt-4 border-t border-slate-100 space-y-1.5">
        <h4 className="font-bold text-slate-900 text-xs mb-2.5">Disponibilidad</h4>
        <label className="flex items-center gap-2.5 py-0.5 text-slate-600 hover:text-slate-900 cursor-pointer select-none leading-snug">
          <input
            type="checkbox"
            checked={filterState.inStockOnly}
            onChange={() => setFilterState({ inStockOnly: !filterState.inStockOnly })}
            className="m-0 shrink-0 rounded border-slate-300 text-[#FF3B1E] accent-[#09090B] w-4 h-4 cursor-pointer"
          />
          <span className={filterState.inStockOnly ? 'font-bold text-[#FF3B1E]' : ''}>
            Solo con stock disponible
          </span>
        </label>
        <label className="flex items-center gap-2.5 py-0.5 text-slate-600 hover:text-slate-900 cursor-pointer select-none leading-snug">
          <input
            type="checkbox"
            checked={filterState.onSaleOnly}
            onChange={() => setFilterState({ onSaleOnly: !filterState.onSaleOnly })}
            className="m-0 shrink-0 rounded border-slate-300 text-[#FF3B1E] accent-[#09090B] w-4 h-4 cursor-pointer"
          />
          <span className={filterState.onSaleOnly ? 'font-bold text-[#FF3B1E]' : ''}>
            Solo productos en oferta
          </span>
        </label>
      </div>
    </div>
  );
};
