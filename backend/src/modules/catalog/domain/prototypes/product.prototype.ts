/**
 * Patrón GoF: Prototype.
 * Permite clonar un producto base junto con sus especificaciones técnicas
 * para crear variantes de hardware (p. ej. 16GB vs 32GB RAM) sin reescribir
 * fichas completas, reseteando SKU y estado inicial.
 */
export interface ProductSpecTemplate {
  key: string;
  value: string;
  order?: number;
}

export interface ProductTemplateData {
  sku: string;
  name: string;
  shortDescription?: string | null;
  description?: string | null;
  brandId: bigint;
  categoryId: bigint;
  salePrice: number;
  offerPrice?: number | null;
  weightKg?: number | null;
  warrantyMonths: number;
  status: string;
  featured: boolean;
  specifications: ProductSpecTemplate[];
}

export interface ProductCloneOverrides {
  sku: string;
  name: string;
  salePrice?: number;
  offerPrice?: number | null;
  status?: string;
  featured?: boolean;
  specOverrides?: Record<string, string>;
}

export class ProductPrototype {
  constructor(private readonly template: ProductTemplateData) {}

  clone(overrides: ProductCloneOverrides): ProductTemplateData {
    const clonedSpecs: ProductSpecTemplate[] = this.template.specifications.map((spec) => ({
      key: spec.key,
      value:
        overrides.specOverrides && spec.key in overrides.specOverrides
          ? overrides.specOverrides[spec.key]
          : spec.value,
      order: spec.order,
    }));

    return {
      sku: overrides.sku.trim().toUpperCase(),
      name: overrides.name.trim(),
      shortDescription: this.template.shortDescription ?? null,
      description: this.template.description ?? null,
      brandId: this.template.brandId,
      categoryId: this.template.categoryId,
      salePrice: overrides.salePrice ?? this.template.salePrice,
      offerPrice:
        overrides.offerPrice !== undefined ? overrides.offerPrice : (this.template.offerPrice ?? null),
      weightKg: this.template.weightKg ?? null,
      warrantyMonths: this.template.warrantyMonths,
      status: overrides.status ?? 'BORRADOR',
      featured: overrides.featured ?? false,
      specifications: clonedSpecs,
    };
  }
}
