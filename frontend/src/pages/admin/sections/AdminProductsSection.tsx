import React, { useState } from 'react';
import {
  Product,
  Category,
  CategoryId,
  Subcategoria,
  Marca,
  ProductoEstado,
  Especificacion
} from '@/shared/types';
import { ProductVisual } from '@/entities/product';
import {
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  X,
  Save,
  Cpu,
  Eye,
  Image as ImageIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useShop } from '@/context/ShopContext';
import { operationsApi } from '@/entities/operations/api/operations.api';
import { AdminPagination, useAdminPagination } from '@/shared/ui';
import { ToggleSwitch } from '@/shared/ui';

interface FormSpecRow {
  especificacion_id?: number | string;
  nombre: string;
  valor: string;
}

interface AdminProductsSectionProps {
  products: Product[];
  categories?: Category[];
  subcategories?: Subcategoria[];
  brands?: Marca[];
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onUpdateProduct: (id: string, updates: Partial<Product>) => void;
  onDeleteProduct: (id: string) => void;
  onNavigateToInventarios?: () => void;
  onNavigateToEspecificaciones?: () => void;
  especificaciones?: Especificacion[];
}

export const AdminProductsSection: React.FC<AdminProductsSectionProps> = ({
  products,
  categories = [],
  subcategories = [],
  brands = [],
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  especificaciones = []
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modal create/edit state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  // Real DB product attributes (no slug, no destacado)
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formBrandId, setFormBrandId] = useState<string>('');
  const [formSubcategoryId, setFormSubcategoryId] = useState<string>('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formPrecioVenta, setFormPrecioVenta] = useState<number>(4999);
  const [formPrecioCompra, setFormPrecioCompra] = useState<number>(4100);
  const [formDescuento, setFormDescuento] = useState<number>(0);
  const [formGarantia, setFormGarantia] = useState<number>(24);
  const [formPeso, setFormPeso] = useState<number>(2.4);
  const [formEstado, setFormEstado] = useState<ProductoEstado>('ACTIVO');
  const [formDescription, setFormDescription] = useState('');

  // Dynamic specifications list
  const [formSpecs, setFormSpecs] = useState<FormSpecRow[]>([]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormSku('DC-' + Math.floor(10000 + Math.random() * 90000));
    setFormBrandId(String(brands[0]?.id || ''));
    setFormSubcategoryId(String(subcategories[0]?.id || ''));
    setFormImageUrl('https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=80');
    setFormPrecioVenta(1999);
    setFormPrecioCompra(1599);
    setFormDescuento(0);
    setFormGarantia(12);
    setFormPeso(1.5);
    setFormEstado('ACTIVO');
    setFormDescription('');

    if (especificaciones.length > 0) {
      setFormSpecs(
        especificaciones.slice(0, 3).map((e) => ({
          especificacion_id: e.id,
          nombre: e.nombre,
          valor: ''
        }))
      );
    } else {
      setFormSpecs([]);
    }

    setIsModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormName(p.name || p.nombre || '');
    setFormSku(p.sku);
    const matchedBrand = brands.find(
      (b) => String(b.id) === String(p.marca_id) || b.nombre.toLowerCase() === (p.brand || '').toLowerCase()
    );
    const matchedSub = subcategories.find(
      (s) => String(s.id) === String(p.subcategoria_id) || s.nombre.toLowerCase() === (p.subCategory || p.subcategoria_nombre || '').toLowerCase()
    );
    setFormBrandId(String(matchedBrand?.id || p.marca_id || brands[0]?.id || ''));
    setFormSubcategoryId(String(matchedSub?.id || p.subcategoria_id || subcategories[0]?.id || ''));
    setFormImageUrl(p.imagen_url || p.images?.[0] || '');

    const venta = p.precio_venta ?? p.price ?? p.precio ?? 0;
    const compra = p.precio_compra ?? p.costo ?? Math.round(venta * 0.82);
    const desc = p.descuento ?? p.discountPercent ?? 0;
    setFormPrecioVenta(venta);
    setFormPrecioCompra(compra);
    setFormDescuento(desc);
    setFormGarantia(p.garantia_meses || p.warrantyMonths || 12);
    setFormPeso(p.peso_kg || 1.5);
    setFormEstado(p.estado === 'INACTIVO' ? 'INACTIVO' : 'ACTIVO');
    setFormDescription(p.description || p.descripcion || '');

    if (p.especificaciones && p.especificaciones.length > 0) {
      setFormSpecs(
        p.especificaciones.map((e) => ({
          especificacion_id: e.especificacion_id,
          nombre: e.nombre || e.name || '',
          valor: e.valor || e.value || ''
        }))
      );
    } else if (p.specs && p.specs.length > 0) {
      setFormSpecs(
        p.specs.map((s) => {
          const matched = especificaciones.find(
            (e) => e.nombre.toLowerCase() === s.name.toLowerCase()
          );
          return {
            especificacion_id: matched?.id,
            nombre: s.name,
            valor: s.value
          };
        })
      );
    } else {
      setFormSpecs([]);
    }

    setIsModalOpen(true);
  };

  const handleAddSpecRow = () => {
    const firstMaster = especificaciones[0];
    setFormSpecs((prev) => [
      ...prev,
      {
        especificacion_id: firstMaster?.id,
        nombre: firstMaster?.nombre || 'Procesador',
        valor: ''
      }
    ]);
  };

  const handleUpdateSpecName = (index: number, newName: string) => {
    const matched = especificaciones.find((e) => e.nombre === newName);
    setFormSpecs((prev) =>
      prev.map((row, idx) =>
        idx === index
          ? { ...row, nombre: newName, especificacion_id: matched?.id }
          : row
      )
    );
  };

  const handleUpdateSpecValue = (index: number, newVal: string) => {
    setFormSpecs((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, valor: newVal } : row))
    );
  };

  const handleRemoveSpecRow = (index: number) => {
    setFormSpecs((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formSku.trim() || !formImageUrl.trim()) {
      addToast('Error', 'Nombre, SKU e Imagen URL son campos obligatorios.', 'error');
      return;
    }

    const cleanSpecs = formSpecs.filter((s) => s.nombre.trim() !== '' && s.valor.trim() !== '');
    const selectedBrandObj = brands.find((b) => String(b.id) === formBrandId);
    const selectedSubObj = subcategories.find((s) => String(s.id) === formSubcategoryId);

    const payload: Partial<Product> = {
      name: formName.trim(),
      nombre: formName.trim(),
      brand: selectedBrandObj?.nombre || 'Genérico',
      marca_id: formBrandId || undefined,
      subcategoria_id: formSubcategoryId || undefined,
      subcategoria_nombre: selectedSubObj?.nombre,
      sku: formSku.trim(),
      imagen_url: formImageUrl.trim(),
      images: [formImageUrl.trim()],
      category: (selectedSubObj?.categoria_nombre?.toLowerCase() || 'laptops') as CategoryId,
      categoria_nombre: selectedSubObj?.categoria_nombre,
      precio_venta: Number(formPrecioVenta),
      precio_compra: Number(formPrecioCompra),
      price: Number(formPrecioVenta),
      precio: Number(formPrecioVenta),
      costo: Number(formPrecioCompra),
      descuento: Number(formDescuento),
      garantia_meses: Number(formGarantia),
      warrantyMonths: Number(formGarantia),
      peso_kg: Number(formPeso),
      estado: formEstado,
      description: formDescription.trim(),
      descripcion: formDescription.trim(),
      specs: cleanSpecs.map((s) => ({
        name: s.nombre,
        value: s.valor.trim()
      })),
      especificaciones: cleanSpecs.map((s, idx) => ({
        id: idx + 1,
        especificacion_id: s.especificacion_id,
        nombre: s.nombre,
        name: s.nombre,
        valor: s.valor.trim(),
        value: s.valor.trim(),
        posicion: idx + 1
      }))
    };

    if (editingProduct) {
      onUpdateProduct(editingProduct.id, payload);
    } else {
      onAddProduct({
        ...payload,
        name: formName.trim(),
        brand: selectedBrandObj?.nombre || 'Genérico',
        sku: formSku.trim(),
        category: (selectedSubObj?.categoria_nombre?.toLowerCase() || 'laptops') as CategoryId,
        price: Number(formPrecioVenta),
        stock: 0,
        stock_actual: 0,
        visualType: 'laptop',
        description: formDescription.trim(),
        rating: 5,
        reviewCount: 0,
        images: [formImageUrl.trim()],
        highlights: ['Garantía oficial'],
        warrantyMonths: formGarantia,
        shippingAvailable: true,
        storePickup: true
      } as Omit<Product, 'id'>);
    }

    setIsModalOpen(false);
  };

  // Paginación unificada (15 registros por página) y orden por creación más reciente primero
  const filteredProducts = products.filter((p) => {
    const q = search.toLowerCase();
    const nameMatch = (p.name || p.nombre || '').toLowerCase().includes(q);
    const skuMatch = p.sku.toLowerCase().includes(q);
    const brandMatch = (p.brand || '').toLowerCase().includes(q);
    const matchesSearch = nameMatch || skuMatch || brandMatch;

    const pCatName = (p.categoria_nombre || p.category || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const selectedNorm = selectedCategory.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const matchesCategory =
      selectedCategory === 'all' ||
      pCatName === selectedNorm ||
      String(p.categoria_id || '') === selectedCategory;

    const isItemActive = p.estado !== 'INACTIVO';
    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'ACTIVO'
        ? isItemActive
        : !isItemActive;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedProducts,
  } = useAdminPagination(filteredProducts, 15, [search, selectedCategory, statusFilter]);

  return (
    <div className="space-y-5 font-sans">
      {/* Filters & Create Product Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row flex-1 items-stretch sm:items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nombre, SKU o marca..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FF3B1E]"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#FF3B1E]"
            >
              <option value="all">Todas las Categorías</option>
              {categories.map((c) => (
                <option key={String(c.id)} value={c.name || c.nombre || String(c.id)}>
                  {c.name || c.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none bg-slate-50 text-slate-700 focus:border-[#FF3B1E]"
          >
            <option value="all">Todos los estados</option>
            <option value="ACTIVO">Activos</option>
            <option value="INACTIVO">Inactivos</option>
          </select>

          <button
            onClick={openCreateModal}
            className="bg-[#FF3B1E] hover:bg-[#d92d13] text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Producto</span>
          </button>
        </div>
      </div>

      {/* Products Table with concise column names: SKU, Nombre, Categoría, Precio Compra, Precio Venta, Estado, Acciones */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-200/80">
              <tr>
                <th className="py-3.5 px-4">SKU</th>
                <th className="py-3.5 px-3">Nombre</th>
                <th className="py-3.5 px-3">Categoría</th>
                <th className="py-3.5 px-3 text-right">Precio Compra</th>
                <th className="py-3.5 px-3 text-right">Precio Venta</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {paginatedProducts.map((p) => {
                const precioVenta = p.precio_venta ?? p.price ?? p.precio ?? 0;
                const precioCompra = p.precio_compra ?? p.costo ?? Math.round(precioVenta * 0.82);
                const isItemActive = p.estado !== 'INACTIVO';

                return (
                  <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-800 text-xs">
                      {p.sku}
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2.5">
                        {p.imagen_url || p.images?.[0] ? (
                          <img
                            src={p.imagen_url || p.images?.[0]}
                            alt={p.name || p.nombre}
                            className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                        ) : null}
                        <div className="min-w-0">
                          <span className="font-bold text-slate-900 text-xs block truncate max-w-xs">
                            {p.name || p.nombre}
                          </span>
                          <span className="text-slate-400 text-xs">
                            {p.brand}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 font-semibold rounded-lg text-xs">
                        {p.categoria_nombre || p.category}
                      </span>
                      {p.subcategoria_nombre && (
                        <span className="block text-[11px] text-slate-400 mt-0.5">
                          {p.subcategoria_nombre}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-right text-slate-600 text-xs tabular-nums">
                      S/ {precioCompra.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                    </td>

                    <td className="py-3.5 px-3 text-right font-bold text-slate-900 text-xs tabular-nums">
                      S/ {precioVenta.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          isItemActive
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {isItemActive ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailProduct(p)}
                          className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Ver detalle del producto"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Editar"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`¿Eliminar ${p.name || p.nombre}?`)) {
                              onDeleteProduct(p.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Eliminar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <AdminPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={setCurrentPage}
          itemLabel="productos"
        />
      </div>

      {/* CREATE / EDIT PRODUCT MODAL (Clean, punctual headers and labels) */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 my-8 flex flex-col max-h-[92vh]"
            >
              {/* Modal Header: Clean and punctual */}
              <div className="bg-[#09090B] text-white p-5 sm:p-6 flex items-center justify-between shrink-0">
                <h3 className="text-lg font-black tracking-tight">
                  {editingProduct ? 'Editar Producto' : 'Agregar Producto'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 text-white/70 hover:text-white rounded-full hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Body with clean punctual labels */}
              <form onSubmit={handleFormSubmit} className="p-6 overflow-y-auto space-y-4">
                {/* Nombre */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nombre <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Ej. ASUS ROG Strix SCAR 18"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      SKU <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formSku}
                      onChange={(e) => setFormSku(e.target.value.toUpperCase())}
                      placeholder="ROG-9021"
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Marca <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formBrandId}
                      onChange={(e) => setFormBrandId(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    >
                      {brands.map((b) => (
                        <option key={String(b.id)} value={String(b.id)}>
                          {b.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Subcategoría <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formSubcategoryId}
                      onChange={(e) => setFormSubcategoryId(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    >
                      {subcategories.map((s) => (
                        <option key={String(s.id)} value={String(s.id)}>
                          {s.categoria_nombre ? `${s.categoria_nombre} › ${s.nombre}` : s.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Imagen URL */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Imagen URL <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center gap-3">
                    {formImageUrl ? (
                      <img
                        src={formImageUrl}
                        alt="Vista previa"
                        className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    )}
                    <input
                      type="url"
                      required
                      value={formImageUrl}
                      onChange={(e) => setFormImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                    <label className="px-3 py-2 bg-[#09090B] hover:bg-zinc-800 text-white font-bold text-[11px] rounded-xl cursor-pointer shrink-0">
                      Subir
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const uploaded = await operationsApi.uploadProductImage(file);
                            setFormImageUrl(uploaded.url);
                            addToast('Imagen subida', 'La imagen se cargó correctamente.', 'success');
                          } catch {
                            addToast('Error', 'No se pudo subir la imagen (máx 5MB).', 'error');
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                {/* Precios y Descuento */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Precio Venta (S/) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min={0.1}
                      required
                      value={formPrecioVenta}
                      onChange={(e) => setFormPrecioVenta(parseFloat(e.target.value) || 0)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Precio Compra (S/) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      required
                      value={formPrecioCompra}
                      onChange={(e) => setFormPrecioCompra(parseFloat(e.target.value) || 0)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Descuento (%)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        max={100}
                        value={formDescuento}
                        onChange={(e) => setFormDescuento(parseFloat(e.target.value) || 0)}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                      />
                      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400">
                        %
                      </span>
                    </div>
                  </div>
                </div>

                {/* Garantía y Peso */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Garantía (Meses) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={formGarantia}
                      onChange={(e) => setFormGarantia(parseInt(e.target.value) || 12)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Peso (Kg)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min={0.1}
                      value={formPeso}
                      onChange={(e) => setFormPeso(parseFloat(e.target.value) || 1)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                    />
                  </div>
                </div>

                {/* Estado con ToggleSwitch */}
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Estado
                  </label>
                  <ToggleSwitch
                    checked={formEstado === 'ACTIVO'}
                    onChange={(checked) => setFormEstado(checked ? 'ACTIVO' : 'INACTIVO')}
                    label={formEstado === 'ACTIVO' ? 'Producto Activo' : 'Producto Inactivo'}
                  />
                </div>

                {/* Especificaciones Técnicas */}
                <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/90 space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
                    <h4 className="text-xs font-extrabold text-slate-900">
                      Especificaciones Técnicas
                    </h4>

                    <button
                      type="button"
                      onClick={handleAddSpecRow}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-800 text-xs font-bold transition-all shadow-2xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Agregar Especificación</span>
                    </button>
                  </div>

                  {formSpecs.length === 0 ? (
                    <div className="py-5 text-center text-slate-400 bg-white rounded-xl border border-dashed border-slate-200 p-3">
                      <p className="text-xs font-medium text-slate-500">Sin especificaciones</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {formSpecs.map((row, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200"
                        >
                          {/* Desplegable de especificaciones */}
                          <div className="w-1/3 min-w-[140px]">
                            <select
                              value={row.nombre}
                              onChange={(e) => handleUpdateSpecName(idx, e.target.value)}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#FF3B1E]"
                            >
                              {especificaciones.length > 0 ? (
                                especificaciones.map((spec) => (
                                  <option key={spec.id} value={spec.nombre}>
                                    {spec.nombre}
                                  </option>
                                ))
                              ) : (
                                <>
                                  <option value="Procesador">Procesador</option>
                                  <option value="Memoria RAM">Memoria RAM</option>
                                  <option value="Almacenamiento SSD">Almacenamiento SSD</option>
                                  <option value="Tarjeta de Video">Tarjeta de Video</option>
                                  <option value="Pantalla">Pantalla</option>
                                </>
                              )}
                            </select>
                          </div>

                          {/* Textfield de valor */}
                          <div className="flex-1">
                            <input
                              type="text"
                              value={row.valor}
                              onChange={(e) => handleUpdateSpecValue(idx, e.target.value)}
                              placeholder="Valor..."
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                            />
                          </div>

                          {/* Botón eliminar */}
                          <button
                            type="button"
                            onClick={() => handleRemoveSpecRow(idx)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Descripción */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Descripción
                  </label>
                  <textarea
                    rows={3}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Descripción del producto..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E]"
                  />
                </div>

                {/* Form Buttons */}
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-bold text-white bg-[#FF3B1E] hover:bg-[#d92d13] rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingProduct ? 'Guardar Cambios' : 'Guardar Producto'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DETAIL PRODUCT MODAL (Ficha técnica completa, imagen y atributos) */}
      <AnimatePresence>
        {detailProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDetailProduct(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 flex flex-col max-h-[90vh]"
            >
              <div className="bg-[#09090B] text-white p-5 flex items-center justify-between shrink-0">
                <div>
                  <h3 className="text-base font-black">
                    Ficha Técnica del Producto
                  </h3>
                  <p className="text-xs text-white/60">
                    SKU: {detailProduct.sku} · {detailProduct.brand}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailProduct(null)}
                  className="p-1.5 text-white/70 hover:text-white rounded-full hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-5">
                {/* Visual Image & Main Info */}
                <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
                  <div className="w-28 h-28 rounded-2xl bg-white p-1 border border-slate-200 shadow-2xs flex items-center justify-center shrink-0 overflow-hidden">
                    <ProductVisual
                      type={detailProduct.visualType}
                      productId={detailProduct.id}
                      imageUrl={detailProduct.imagen_url || detailProduct.images?.[0]}
                      alt={detailProduct.name || detailProduct.nombre}
                      size="lg"
                      className="!w-full !h-full"
                    />
                  </div>
                  <div className="space-y-1 text-center sm:text-left">
                    <span className="text-xs font-bold text-[#FF3B1E] uppercase tracking-wider block">
                      {detailProduct.category.replace('-', ' ')}
                    </span>
                    <h4 className="text-base font-extrabold text-slate-900 leading-tight">
                      {detailProduct.name || detailProduct.nombre}
                    </h4>
                    <p className="text-xs text-slate-500 font-medium">
                      Marca: <strong className="text-slate-800">{detailProduct.brand}</strong> · SKU: <span className="font-semibold text-slate-800">{detailProduct.sku}</span>
                    </p>
                    <div className="pt-1 flex items-center justify-center sm:justify-start gap-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${detailProduct.estado !== 'INACTIVO' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                        {detailProduct.estado !== 'INACTIVO' ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Precios y Logística */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-slate-400 block font-medium">Precio Compra</span>
                    <span className="text-sm font-bold text-slate-800 block mt-0.5 tabular-nums">
                      S/ {(detailProduct.precio_compra ?? detailProduct.costo ?? 0).toFixed(2)}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-slate-400 block font-medium">Precio Venta</span>
                    <span className="text-sm font-black text-[#FF3B1E] block mt-0.5 tabular-nums">
                      S/ {(detailProduct.precio_venta ?? detailProduct.price ?? 0).toFixed(2)}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-slate-400 block font-medium">Garantía</span>
                    <span className="text-sm font-bold text-slate-800 block mt-0.5">
                      {detailProduct.garantia_meses || detailProduct.warrantyMonths || 12} meses
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-slate-400 block font-medium">Peso Envíos</span>
                    <span className="text-sm font-bold text-slate-800 block mt-0.5 tabular-nums">
                      {detailProduct.peso_kg || 1.5} kg
                    </span>
                  </div>
                </div>

                {/* Especificaciones Técnicas */}
                <div>
                  <h5 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-[#FF3B1E]" />
                    <span>Especificaciones Técnicas</span>
                  </h5>
                  <div className="border border-slate-200 rounded-2xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-3">Característica</th>
                          <th className="py-2.5 px-3">Detalle / Valor</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {(detailProduct.especificaciones && detailProduct.especificaciones.length > 0) ? (
                          detailProduct.especificaciones.map((spec, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50">
                              <td className="py-2 px-3 font-semibold text-slate-800 w-1/3">
                                {spec.nombre || spec.name}
                              </td>
                              <td className="py-2 px-3 text-slate-600">
                                {spec.valor || spec.value || '—'}
                              </td>
                            </tr>
                          ))
                        ) : (detailProduct.specs && detailProduct.specs.length > 0) ? (
                          detailProduct.specs.map((spec, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50">
                              <td className="py-2 px-3 font-semibold text-slate-800 w-1/3">
                                {spec.name}
                              </td>
                              <td className="py-2 px-3 text-slate-600">
                                {spec.value || '—'}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={2} className="py-4 text-center text-slate-400">
                              Sin especificaciones registradas
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Descripción */}
                {(detailProduct.description || detailProduct.descripcion) && (
                  <div className="text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                    <span className="font-bold text-slate-800 block mb-1">Descripción:</span>
                    <p className="leading-relaxed">{detailProduct.description || detailProduct.descripcion}</p>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      const p = detailProduct;
                      setDetailProduct(null);
                      openEditModal(p);
                    }}
                    className="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer flex items-center gap-1.5"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Editar Producto</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailProduct(null)}
                    className="px-4 py-2 text-xs font-bold text-white bg-[#09090B] hover:bg-zinc-800 rounded-xl cursor-pointer"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const AdminProductosSection = AdminProductsSection;
