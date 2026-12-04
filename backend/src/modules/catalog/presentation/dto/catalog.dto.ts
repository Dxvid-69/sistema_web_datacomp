import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';

// --- Category DTOs ---
export class CreateCategoryRequestDto {
  @ApiProperty({ example: 'Laptops' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ example: 'Laptops gamers y de oficina' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=80' })
  @IsOptional()
  @IsString()
  imagen_url?: string;
}

export class UpdateCategoryRequestDto {
  @ApiPropertyOptional({ example: 'Laptops' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'Laptops gamers y de oficina' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=80' })
  @IsOptional()
  @IsString()
  imagen_url?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class CreateSubcategoryRequestDto {
  @ApiProperty({ example: '1' })
  @IsString()
  @IsNotEmpty()
  categoryId!: string;

  @ApiProperty({ example: 'Laptops Gamer' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ example: 'Portátiles con GPU dedicada' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateSubcategoryRequestDto {
  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({ example: 'Laptops Gamer' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'Portátiles con GPU dedicada' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class CategoryResponseDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: 'Laptops' })
  name!: string;

  @ApiProperty({ example: 'Laptops gamers y de oficina', nullable: true })
  description!: string | null;

  @ApiProperty({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=80', nullable: true })
  imagen_url!: string | null;

  @ApiProperty({ example: true })
  active!: boolean;
}

// --- Brand DTOs ---
export class CreateBrandRequestDto {
  @ApiProperty({ example: 'ASUS' })
  @IsString()
  @IsNotEmpty()
  name!: string;
}

export class UpdateBrandRequestDto {
  @ApiPropertyOptional({ example: 'ASUS' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class BrandResponseDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: 'ASUS' })
  name!: string;

  @ApiProperty({ example: true })
  active!: boolean;
}

// --- Specification Master DTOs ---
export class CreateSpecificationRequestDto {
  @ApiProperty({ example: 'Procesador' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ example: 'Rendimiento' })
  @IsOptional()
  @IsString()
  group?: string;

  @ApiPropertyOptional({ example: 'GHz' })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiPropertyOptional({ example: 'Modelo del procesador principal' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateSpecificationRequestDto {
  @ApiPropertyOptional({ example: 'Procesador' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'Rendimiento' })
  @IsOptional()
  @IsString()
  group?: string;

  @ApiPropertyOptional({ example: 'GHz' })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiPropertyOptional({ example: 'Descripción' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

// --- Product Specification DTOs ---
export class ProductSpecInputDto {
  @ApiProperty({ example: '1' })
  @IsString()
  @IsNotEmpty()
  specificationId!: string;

  @ApiProperty({ example: 'Intel Core i7-13650HX' })
  @IsString()
  @IsNotEmpty()
  value!: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsInt()
  position?: number;
}

export class ProductImageInputDto {
  @ApiProperty({ example: 'https://datacomp.pe/images/laptop-asus-1.jpg' })
  @IsString()
  @IsNotEmpty()
  url!: string;

  @ApiPropertyOptional({ example: 'Vista frontal laptop ASUS ROG' })
  @IsOptional()
  @IsString()
  altText?: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsInt()
  position?: number;
}

// --- Product Request / Query DTOs ---
export class CreateProductRequestDto {
  @ApiProperty({ example: '1' })
  @IsString()
  @IsNotEmpty()
  subcategoryId!: string;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsString()
  brandId?: string;

  @ApiProperty({ example: 'LAP-ASUS-001' })
  @IsString()
  @IsNotEmpty()
  sku!: string;

  @ApiProperty({ example: 'Laptop ASUS ROG Strix G16' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80' })
  @IsString()
  @IsNotEmpty()
  imagen_url!: string;

  @ApiPropertyOptional({ example: 'Potente laptop gamer...' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 4200.0, description: 'Costo de compra neto (uso administrativo)' })
  @IsNumber()
  @Min(0)
  purchasePrice!: number;

  @ApiProperty({ example: 5299.0, description: 'Precio de venta (incluye IGV)' })
  @IsNumber()
  @Min(0)
  salePrice!: number;

  @ApiPropertyOptional({ example: 5.0, description: 'Descuento porcentual 0-100' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  discount?: number;

  @ApiPropertyOptional({ example: 2.5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  weightKg?: number;

  @ApiPropertyOptional({ example: 12 })
  @IsOptional()
  @IsInt()
  @Min(0)
  warrantyMonths?: number;

  @ApiPropertyOptional({ type: [ProductSpecInputDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductSpecInputDto)
  specifications?: ProductSpecInputDto[];

  @ApiPropertyOptional({ type: [ProductImageInputDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductImageInputDto)
  images?: ProductImageInputDto[];
}

export class UpdateProductRequestDto {
  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsString()
  subcategoryId?: string;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsString()
  brandId?: string;

  @ApiPropertyOptional({ example: 'Laptop ASUS ROG Strix G16 v2' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80' })
  @IsOptional()
  @IsString()
  imagen_url?: string;

  @ApiPropertyOptional({ example: 'Descripción actualizada' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 4100.0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  purchasePrice?: number;

  @ApiPropertyOptional({ example: 5199.0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  salePrice?: number;

  @ApiPropertyOptional({ example: 10.0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  discount?: number;

  @ApiPropertyOptional({ example: 2.5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  weightKg?: number;

  @ApiPropertyOptional({ example: 24 })
  @IsOptional()
  @IsInt()
  @Min(0)
  warrantyMonths?: number;

  @ApiPropertyOptional({ example: 'ACTIVO', enum: ['ACTIVO', 'INACTIVO'] })
  @IsOptional()
  @IsString()
  status?: string;
}

export class ProductQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filtrar por slug de categoría' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ description: 'Filtrar por slug de subcategoría' })
  @IsOptional()
  @IsString()
  subcategory?: string;

  @ApiPropertyOptional({ description: 'Filtrar por nombre de marca (una o varias separadas por coma)' })
  @IsOptional()
  @IsString()
  brand?: string;

  @ApiPropertyOptional({ description: 'Solo productos con stock disponible (true/false)' })
  @IsOptional()
  @IsString()
  inStock?: string;

  @ApiPropertyOptional({ description: 'Solo productos con descuento activo (true/false)' })
  @IsOptional()
  @IsString()
  onSale?: string;

  @ApiPropertyOptional({ description: 'Precio mínimo de venta' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({ description: 'Precio máximo de venta' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({ description: 'Término de búsqueda por nombre o descripción' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Ordenar por campo: price_asc, price_desc, newest, name_asc' })
  @IsOptional()
  @IsString()
  sort?: string;
  @ApiPropertyOptional({ description: 'Filtrar por estado (solo uso administrativo: ACTIVO o INACTIVO)' })
  @IsOptional()
  @IsString()
  status?: string;
}

// --- Product Response DTOs ---
export class ProductSummaryResponseDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: 'LAP-ASUS-001' })
  sku!: string;

  @ApiProperty({ example: 'Laptop ASUS ROG Strix G16' })
  name!: string;

  @ApiProperty({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80', nullable: true })
  imagen_url!: string | null;

  @ApiProperty({ example: '4200.00' })
  purchasePrice?: string;

  @ApiProperty({ example: '5299.00' })
  salePrice!: string;

  @ApiProperty({ example: '5.00' })
  discount!: string;

  @ApiProperty({ example: '5034.05', description: 'Precio final tras descuento directo' })
  finalPrice!: string;

  @ApiProperty({ example: 'ASUS', nullable: true })
  brand!: string | null;

  @ApiProperty({ example: '1', nullable: true })
  brandId?: string | null;

  @ApiProperty({ example: 'Laptops' })
  category!: string;

  @ApiProperty({ example: '1' })
  categoryId!: string;

  @ApiProperty({ example: 'Laptops Gamer' })
  subcategory!: string;

  @ApiProperty({ example: '1' })
  subcategoryId!: string;

  @ApiProperty({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80', nullable: true })
  mainImageUrl!: string | null;

  @ApiProperty({ example: 15, description: 'Stock disponible en inventario' })
  availableStock!: number;

  @ApiProperty({ example: 5, description: 'Stock mínimo configurado en inventario' })
  minimumStock!: number;

  @ApiProperty({ example: 'ACTIVO' })
  status!: string;

  @ApiProperty({ example: 'Potente laptop gamer...', nullable: true })
  description?: string | null;

  @ApiProperty({ example: '2.500', nullable: true })
  weightKg?: string | null;

  @ApiProperty({ example: 12, nullable: true })
  warrantyMonths?: number | null;

  @ApiPropertyOptional()
  createdAt?: string;

  @ApiPropertyOptional({ example: 4.5, description: 'Promedio real de calificaciones publicadas (0 a 5)' })
  rating?: number;

  @ApiPropertyOptional({ example: 4, description: 'Cantidad real de opiniones publicadas' })
  reviewCount?: number;

  @ApiPropertyOptional({ example: [{ specificationId: '1', name: 'Procesador', value: 'Intel Core i7', group: 'Rendimiento', unit: null }] })
  specifications?: { specificationId: string; name: string; value: string; group: string | null; unit: string | null }[];
}

export class ProductDetailResponseDto extends ProductSummaryResponseDto {
  @ApiProperty({ example: [{ id: '1', url: '...', position: 0 }] })
  images!: { id: string; url: string; altText: string | null; position: number }[];

  @ApiProperty({ example: [{ name: 'Procesador', value: 'Intel Core i7' }] })
  declare specifications: { specificationId: string; name: string; value: string; group: string | null; unit: string | null }[];
}
