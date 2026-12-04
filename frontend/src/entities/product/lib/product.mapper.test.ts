import { describe, it, expect } from 'vitest';
import { mapBackendProductToUiProduct } from './product.mapper';

describe('product.mapper', () => {
  it('maps backend DTO to frontend Product interface with correct types and visual deductions', () => {
    const backendDto = {
      id: 42,
      sku: 'LAP-ASUS-ROG16',
      name: 'Laptop Gamer ASUS ROG Strix G16',
      imagen_url: 'https://images.unsplash.com/photo-asus-laptop.jpg',
      brand: { name: 'ASUS' },
      category: { name: 'Laptops' },
      subcategory: { name: 'Laptops Gamer' },
      salePrice: '5299.00',
      finalPrice: '5299.00',
      discount: '10',
      availableStock: 12,
      images: [
        { url: 'https://images.unsplash.com/photo-asus-laptop.jpg', isPrimary: true },
      ],
      description: 'Potente laptop con Intel Core i9 y RTX 4070.',
      specifications: [
        { name: 'Procesador', value: 'Intel Core i9-13980HX' },
        { name: 'GPU', value: 'NVIDIA RTX 4070 8GB' },
      ],
      rating: 4.8,
      reviewCount: 35,
      warrantyMonths: 12,
    };

    const mapped = mapBackendProductToUiProduct(backendDto);

    expect(mapped.id).toBe('42');
    expect(mapped.sku).toBe('LAP-ASUS-ROG16');
    expect(mapped.nombre).toBe('Laptop Gamer ASUS ROG Strix G16');
    expect(mapped.brand).toBe('ASUS');
    expect(mapped.category).toBe('laptops');
    expect(mapped.price).toBe(5299);
    expect(mapped.originalPrice).toBe(5299);
    expect(mapped.discountPercent).toBe(10);
    expect(mapped.stock).toBe(12);
    expect(mapped.images[0]).toBe('https://images.unsplash.com/photo-asus-laptop.jpg');
    expect(mapped.visualType).toBe('laptop');
    expect(mapped.rating).toBe(4.8);
    expect(mapped.reviewCount).toBe(35);
    expect(mapped.warrantyMonths).toBe(12);
    expect(mapped.specs).toHaveLength(2);
  });

  it('deduces visualType for GPU hardware properly', () => {
    const gpuDto = {
      id: 99,
      name: 'Tarjeta de Video NVIDIA RTX 4080 Super',
      category: { name: 'Componentes' },
      subcategory: { name: 'Tarjetas de Video' },
      salePrice: '4200.00',
    };

    const mapped = mapBackendProductToUiProduct(gpuDto);
    expect(mapped.visualType).toBe('gpu');
  });
});
