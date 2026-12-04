import { Product } from '@/shared/types';

export function mapBackendProductToUiProduct(dto: any): Product {
  const price = parseFloat(dto.finalPrice || dto.salePrice || '0');
  const salePrice = parseFloat(dto.salePrice || '0');
  const discountVal = parseFloat(dto.discount || '0');
  const hasDiscount = discountVal > 0;

  const brandName =
    typeof dto.brand === 'string'
      ? dto.brand
      : dto.brand?.name || dto.marca_nombre || 'DataComp';

  const subcatName =
    typeof dto.subcategory === 'string'
      ? dto.subcategory
      : dto.subcategory?.name || dto.subcategoria_nombre || '';

  const categoryName =
    (typeof dto.category === 'string' ? dto.category : dto.category?.name) ||
    dto.categoria_nombre ||
    'Laptops';
  const categoryKey = categoryName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-');

  const stock =
    typeof dto.availableStock === 'number'
      ? dto.availableStock
      : typeof dto.stock_actual === 'number'
      ? dto.stock_actual
      : 0;

  const minStock =
    typeof dto.minimumStock === 'number'
      ? dto.minimumStock
      : typeof dto.stock_minimo === 'number'
      ? dto.stock_minimo
      : 5;

  const primaryImage = dto.imagen_url || dto.mainImageUrl || '';
  const galleryImages = Array.isArray(dto.images)
    ? dto.images.map((img: any) => (typeof img === 'string' ? img : img?.url)).filter(Boolean)
    : [];

  const images = Array.from(new Set([primaryImage, ...galleryImages].filter(Boolean)));
  if (images.length === 0) {
    images.push('https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=80');
  }

  // Deduce visualType based on category or subcategory name
  const textForType = `${dto.name || ''} ${subcatName} ${categoryName}`.toLowerCase();
  let visualType: Product['visualType'] = 'laptop';
  if (textForType.includes('gpu') || textForType.includes('tarjeta') || textForType.includes('rtx')) visualType = 'gpu';
  else if (textForType.includes('cpu') || textForType.includes('procesador') || textForType.includes('ryzen') || textForType.includes('intel')) visualType = 'cpu';
  else if (textForType.includes('monitor') || textForType.includes('pantalla')) visualType = 'monitor';
  else if (textForType.includes('teclado') || textForType.includes('keyboard')) visualType = 'keyboard';
  else if (textForType.includes('mouse') || textForType.includes('raton')) visualType = 'mouse';
  else if (textForType.includes('headset') || textForType.includes('auricular') || textForType.includes('audifono') || textForType.includes('audífono')) visualType = 'headset';
  else if (textForType.includes('ssd') || textForType.includes('almacenamiento') || textForType.includes('nvme')) visualType = 'ssd';
  else if (textForType.includes('ram') || textForType.includes('memoria')) visualType = 'ram';
  else if (textForType.includes('router') || textForType.includes('red')) visualType = 'router';
  else if (textForType.includes('computadora') || textForType.includes('pc') || textForType.includes('desktop')) visualType = 'desktop';

  const mappedSpecs = Array.isArray(dto.specifications)
    ? dto.specifications.map((s: any) => {
        const specName = s.specification?.name || s.nombre || s.name || 'Especificación';
        const rawVal = String(s.value ?? s.valor ?? '').trim();
        const unit = s.unit ?? s.unidad ?? s.specification?.unit ?? null;
        const formattedVal =
          unit && rawVal && !rawVal.toLowerCase().includes(String(unit).toLowerCase())
            ? `${rawVal} ${unit}`
            : rawVal;
        return {
          name: specName,
          value: formattedVal,
        };
      })
    : [];

  const derivedHighlights =
    mappedSpecs.length > 0
      ? [
          ...mappedSpecs.slice(0, 3).map((s: { name: string; value: string }) => `${s.name}: ${s.value}`),
          `Garantía oficial de ${typeof dto.warrantyMonths === 'number' ? dto.warrantyMonths : 12} meses`,
        ]
      : ['Garantía oficial', 'Envío inmediato'];

  return {
    id: String(dto.id || dto.sku),
    sku: dto.sku || `SKU-${dto.id}`,
    nombre: dto.name || 'Producto DataComp',
    name: dto.name || 'Producto DataComp',
    imagen_url: primaryImage,
    brand: brandName,
    marca_id: dto.brandId ? Number(dto.brandId) : undefined,
    category: categoryKey as any,
    categoria_nombre: categoryName,
    subcategoria_id: dto.subcategoryId ? Number(dto.subcategoryId) : undefined,
    subcategoria_nombre: subcatName,
    subCategory: subcatName,
    precio_compra: dto.purchasePrice ? parseFloat(dto.purchasePrice) : undefined,
    precio_venta: salePrice,
    price: price > 0 ? price : salePrice,
    originalPrice: hasDiscount ? salePrice : undefined,
    discountPercent: hasDiscount ? discountVal : undefined,
    rating: typeof dto.rating === 'number' ? Number(dto.rating.toFixed(1)) : 0,
    reviewCount: typeof dto.reviewCount === 'number' ? dto.reviewCount : 0,
    stock,
    stock_actual: stock,
    stock_minimo: minStock,
    estado: (dto.status === 'INACTIVO' ? 'INACTIVO' : 'ACTIVO') as any,
    peso_kg: dto.weightKg ? parseFloat(dto.weightKg) : undefined,
    garantia_meses: typeof dto.warrantyMonths === 'number' ? dto.warrantyMonths : 12,
    images,
    visualType,
    description: dto.description || '',
    highlights: derivedHighlights,
    specs: mappedSpecs,
    warrantyMonths: typeof dto.warrantyMonths === 'number' ? dto.warrantyMonths : 12,
    shippingAvailable: true,
    storePickup: true,
  };
}
