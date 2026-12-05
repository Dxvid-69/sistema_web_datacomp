"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CatalogService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const domain_event_bus_service_1 = require("../../../../shared/application/events/domain-event-bus.service");
const money_vo_1 = require("../../../../shared/domain/value-objects/money.vo");
const product_query_builder_1 = require("../../domain/builders/product-query.builder");
const catalog_cache_proxy_1 = require("../../infrastructure/catalog-cache.proxy");
function normalizeKey(value) {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}
let CatalogService = class CatalogService {
    prisma;
    cacheProxy;
    eventBus;
    constructor(prisma, cacheProxy, eventBus) {
        this.prisma = prisma;
        this.cacheProxy = cacheProxy;
        this.eventBus = eventBus;
    }
    onModuleInit() {
        this.eventBus?.subscribe('inventory.updated', async () => {
            this.cacheProxy.invalidate('products');
        });
        setTimeout(() => {
            void Promise.all([
                this.listCategories(true),
                this.listBrands(true),
                this.searchProducts({ page: 1, limit: 20, skip: 0 }),
            ]).catch(() => undefined);
        }, 500);
    }
    async listCategories(onlyActive = true) {
        const loader = async () => {
            const categories = await this.prisma.category.findMany({
                where: onlyActive ? { active: true } : undefined,
                orderBy: onlyActive ? { name: 'asc' } : [{ createdAt: 'desc' }, { id: 'desc' }],
            });
            return categories.map((c) => this.toCategoryResponse(c));
        };
        if (onlyActive) {
            return this.cacheProxy.getOrLoad('categories', 'active', loader);
        }
        return loader();
    }
    async createCategory(dto) {
        const cleanName = dto.name.trim();
        const existing = await this.prisma.category.findFirst({
            where: { name: { equals: cleanName, mode: 'insensitive' } },
        });
        if (existing) {
            throw new common_1.ConflictException(`Ya existe una categoría con el nombre '${cleanName}'.`);
        }
        const category = await this.prisma.category.create({
            data: {
                name: cleanName,
                description: dto.description?.trim(),
                imageUrl: dto.imagen_url?.trim() || null,
                active: true,
            },
        });
        this.cacheProxy.invalidateAll();
        return this.toCategoryResponse(category);
    }
    async updateCategory(id, dto) {
        const category = await this.prisma.category.findUnique({ where: { id } });
        if (!category)
            throw new common_1.NotFoundException('Categoría no encontrada.');
        const updated = await this.prisma.category.update({
            where: { id },
            data: {
                name: dto.name?.trim(),
                description: dto.description !== undefined ? dto.description?.trim() : undefined,
                imageUrl: dto.imagen_url !== undefined ? dto.imagen_url?.trim() || null : undefined,
                active: dto.active,
            },
        });
        this.cacheProxy.invalidateAll();
        return this.toCategoryResponse(updated);
    }
    async resolveCategoryId(categoryFilter) {
        const trimmed = categoryFilter.trim();
        if (/^\d+$/.test(trimmed))
            return BigInt(trimmed);
        const key = normalizeKey(trimmed);
        const categories = await this.prisma.category.findMany();
        const match = categories.find((c) => normalizeKey(c.name) === key || c.name.toLowerCase() === trimmed.toLowerCase());
        return match ? match.id : null;
    }
    async resolveSubcategoryId(subFilter) {
        const trimmed = subFilter.trim();
        if (/^\d+$/.test(trimmed))
            return BigInt(trimmed);
        const key = normalizeKey(trimmed);
        const subs = await this.prisma.subcategory.findMany();
        const match = subs.find((s) => normalizeKey(s.name) === key || s.name.toLowerCase() === trimmed.toLowerCase());
        return match ? match.id : null;
    }
    async listSubcategories(categoryFilter, onlyActive = true) {
        const where = onlyActive ? { active: true, category: { active: true } } : {};
        if (categoryFilter) {
            const catId = await this.resolveCategoryId(categoryFilter);
            if (!catId)
                return [];
            where.categoryId = catId;
        }
        const subcategories = await this.prisma.subcategory.findMany({
            where,
            include: { category: true },
            orderBy: onlyActive ? [{ categoryId: 'asc' }, { name: 'asc' }] : [{ createdAt: 'desc' }, { id: 'desc' }],
        });
        return subcategories.map((sc) => ({
            id: sc.id.toString(),
            categoryId: sc.categoryId.toString(),
            categoryName: sc.category.name,
            name: sc.name,
            description: sc.description,
            active: sc.active,
            createdAt: sc.createdAt?.toISOString?.() ?? undefined,
        }));
    }
    async createSubcategory(dto) {
        const categoryId = BigInt(dto.categoryId);
        const category = await this.prisma.category.findUnique({ where: { id: categoryId } });
        if (!category)
            throw new common_1.NotFoundException('Categoría padre no encontrada.');
        const sub = await this.prisma.subcategory.create({
            data: {
                categoryId,
                name: dto.name.trim(),
                description: dto.description?.trim(),
                active: true,
            },
            include: { category: true },
        });
        return {
            id: sub.id.toString(),
            categoryId: sub.categoryId.toString(),
            categoryName: sub.category.name,
            name: sub.name,
            description: sub.description,
            active: sub.active,
        };
    }
    async updateSubcategory(id, dto) {
        const sub = await this.prisma.subcategory.findUnique({ where: { id } });
        if (!sub)
            throw new common_1.NotFoundException('Subcategoría no encontrada.');
        const updated = await this.prisma.subcategory.update({
            where: { id },
            data: {
                categoryId: dto.categoryId ? BigInt(dto.categoryId) : undefined,
                name: dto.name?.trim(),
                description: dto.description !== undefined ? dto.description?.trim() : undefined,
                active: dto.active,
            },
            include: { category: true },
        });
        return {
            id: updated.id.toString(),
            categoryId: updated.categoryId.toString(),
            categoryName: updated.category.name,
            name: updated.name,
            description: updated.description,
            active: updated.active,
        };
    }
    async listBrands(onlyActive = true) {
        const loader = async () => {
            const brands = await this.prisma.brand.findMany({
                where: onlyActive ? { active: true } : undefined,
                orderBy: onlyActive ? { name: 'asc' } : { id: 'desc' },
            });
            return brands.map((b) => ({
                id: b.id.toString(),
                name: b.name,
                active: b.active,
            }));
        };
        if (onlyActive) {
            return this.cacheProxy.getOrLoad('brands', 'active', loader);
        }
        return loader();
    }
    async createBrand(dto) {
        const existing = await this.prisma.brand.findUnique({ where: { name: dto.name.trim() } });
        if (existing)
            throw new common_1.ConflictException(`La marca '${dto.name}' ya existe.`);
        const brand = await this.prisma.brand.create({
            data: { name: dto.name.trim(), active: true },
        });
        this.cacheProxy.invalidate('brands');
        this.cacheProxy.invalidate('products');
        return { id: brand.id.toString(), name: brand.name, active: brand.active };
    }
    async updateBrand(id, dto) {
        const existing = await this.prisma.brand.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Marca no encontrada.');
        const updated = await this.prisma.brand.update({
            where: { id },
            data: {
                name: dto.name?.trim(),
                active: dto.active,
            },
        });
        this.cacheProxy.invalidate('brands');
        this.cacheProxy.invalidate('products');
        return { id: updated.id.toString(), name: updated.name, active: updated.active };
    }
    async listSpecifications() {
        const specs = await this.prisma.specification.findMany({
            include: {
                _count: {
                    select: { productSpecifications: true },
                },
            },
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        });
        return specs.map((s) => ({
            id: s.id.toString(),
            name: s.name,
            group: s.group,
            unit: s.unit,
            description: s.description,
            active: s.active,
            productCount: s._count?.productSpecifications ?? 0,
            createdAt: s.createdAt?.toISOString?.() ?? undefined,
        }));
    }
    async createSpecification(dto) {
        const existing = await this.prisma.specification.findUnique({ where: { name: dto.name.trim() } });
        if (existing)
            throw new common_1.ConflictException(`La especificación '${dto.name}' ya existe.`);
        const created = await this.prisma.specification.create({
            data: {
                name: dto.name.trim(),
                group: dto.group?.trim(),
                unit: dto.unit?.trim(),
                description: dto.description?.trim(),
                active: true,
            },
        });
        return {
            id: created.id.toString(),
            name: created.name,
            group: created.group,
            unit: created.unit,
            description: created.description,
            active: created.active,
        };
    }
    async updateSpecification(id, dto) {
        const existing = await this.prisma.specification.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Especificación no encontrada.');
        const updated = await this.prisma.specification.update({
            where: { id },
            data: {
                name: dto.name?.trim(),
                group: dto.group !== undefined ? dto.group?.trim() : undefined,
                unit: dto.unit !== undefined ? dto.unit?.trim() : undefined,
                description: dto.description !== undefined ? dto.description?.trim() : undefined,
                active: dto.active,
            },
        });
        return {
            id: updated.id.toString(),
            name: updated.name,
            group: updated.group,
            unit: updated.unit,
            description: updated.description,
            active: updated.active,
        };
    }
    async listProductSpecifications(productId) {
        const rows = await this.prisma.productSpecification.findMany({
            where: productId ? { productId } : undefined,
            include: {
                specification: true,
                product: { select: { id: true, sku: true, name: true } },
            },
            orderBy: [{ productId: 'asc' }, { position: 'asc' }],
            take: productId ? undefined : 5000,
        });
        return rows.map((r) => ({
            productId: r.productId.toString(),
            productSku: r.product.sku,
            productName: r.product.name,
            specificationId: r.specificationId.toString(),
            specificationName: r.specification.name,
            specificationGroup: r.specification.group,
            specificationUnit: r.specification.unit,
            group: r.specification.group,
            unit: r.specification.unit,
            value: r.value,
            position: r.position,
        }));
    }
    async upsertProductSpecifications(productId, specs) {
        const product = await this.prisma.product.findUnique({ where: { id: productId } });
        if (!product)
            throw new common_1.NotFoundException('Producto no encontrado.');
        for (const [idx, s] of specs.entries()) {
            const specId = BigInt(s.specificationId);
            await this.prisma.productSpecification.upsert({
                where: { productId_specificationId: { productId, specificationId: specId } },
                create: {
                    productId,
                    specificationId: specId,
                    value: s.value.trim(),
                    position: s.position ?? idx,
                },
                update: {
                    value: s.value.trim(),
                    position: s.position ?? idx,
                },
            });
        }
        return this.listProductSpecifications(productId);
    }
    async buildProductWhere(query, onlyActive) {
        const builder = new product_query_builder_1.ProductQueryBuilder().onlyActive(onlyActive);
        if (!onlyActive) {
            builder.withStatus(query.status);
        }
        if (query.category) {
            const catId = await this.resolveCategoryId(query.category);
            if (!catId)
                return null;
            builder.withCategoryId(catId);
        }
        if (query.subcategory) {
            const subId = await this.resolveSubcategoryId(query.subcategory);
            if (!subId)
                return null;
            builder.withSubcategoryId(subId);
        }
        return builder
            .withBrands(query.brand)
            .onlyInStock(query.inStock)
            .onlyOnSale(query.onSale)
            .withPriceRange(query.minPrice, query.maxPrice)
            .withSearch(query.search)
            .build();
    }
    async runProductSearch(query, onlyActive) {
        const where = await this.buildProductWhere(query, onlyActive);
        if (!where) {
            return {
                data: [],
                meta: { page: query.page, limit: query.limit, total: 0, totalPages: 0 },
            };
        }
        let orderBy = [
            { createdAt: 'desc' },
            { id: 'desc' },
        ];
        if (query.sort === 'price_asc' || query.sort === 'price-asc')
            orderBy = { salePrice: 'asc' };
        else if (query.sort === 'price_desc' || query.sort === 'price-desc')
            orderBy = { salePrice: 'desc' };
        else if (query.sort === 'newest')
            orderBy = [{ createdAt: 'desc' }, { id: 'desc' }];
        else if (query.sort === 'name_asc')
            orderBy = { name: 'asc' };
        const includeSpecs = onlyActive || query.limit <= 50;
        const [total, products] = await Promise.all([
            this.prisma.product.count({ where }),
            this.prisma.product.findMany({
                where,
                skip: query.skip,
                take: query.limit,
                orderBy,
                include: {
                    brand: true,
                    subcategory: { include: { category: true } },
                    inventory: true,
                    images: { orderBy: { position: 'asc' }, take: 1 },
                    ...(includeSpecs
                        ? {
                            specifications: {
                                include: { specification: true },
                                orderBy: { position: 'asc' },
                                take: 6,
                            },
                        }
                        : {}),
                },
            }),
        ]);
        const reviewStats = products.length > 0 && includeSpecs
            ? await this.getReviewStatsMap(products.map((p) => p.id))
            : new Map();
        return {
            data: products.map((p) => this.toSummaryResponse(p, reviewStats.get(p.id.toString()))),
            meta: {
                page: query.page,
                limit: query.limit,
                total,
                totalPages: Math.ceil(total / query.limit),
            },
        };
    }
    async searchProducts(query) {
        const cacheKey = JSON.stringify({
            page: query.page,
            limit: query.limit,
            category: query.category ?? null,
            subcategory: query.subcategory ?? null,
            brand: query.brand ?? null,
            inStock: query.inStock ?? null,
            onSale: query.onSale ?? null,
            minPrice: query.minPrice ?? null,
            maxPrice: query.maxPrice ?? null,
            search: query.search ?? null,
            sort: query.sort ?? null,
        });
        return this.cacheProxy.getOrLoad('products', cacheKey, () => this.runProductSearch(query, true));
    }
    async searchAdminProducts(query) {
        const cacheKey = JSON.stringify({
            page: query.page,
            limit: query.limit,
            category: query.category ?? null,
            subcategory: query.subcategory ?? null,
            brand: query.brand ?? null,
            inStock: query.inStock ?? null,
            onSale: query.onSale ?? null,
            minPrice: query.minPrice ?? null,
            maxPrice: query.maxPrice ?? null,
            search: query.search ?? null,
            sort: query.sort ?? null,
        });
        return this.cacheProxy.getOrLoad('admin_products', cacheKey, () => this.runProductSearch(query, false));
    }
    async getProductByIdOrSku(idOrSku) {
        const isNumeric = /^\d+$/.test(idOrSku);
        const product = await this.prisma.product.findFirst({
            where: isNumeric
                ? { id: BigInt(idOrSku), status: 'ACTIVO' }
                : { sku: idOrSku, status: 'ACTIVO' },
            include: {
                brand: true,
                subcategory: { include: { category: true } },
                inventory: true,
                images: { orderBy: { position: 'asc' } },
                specifications: {
                    include: { specification: true },
                    orderBy: { position: 'asc' },
                },
            },
        });
        if (!product) {
            throw new common_1.NotFoundException(`Producto '${idOrSku}' no encontrado.`);
        }
        const statsMap = await this.getReviewStatsMap([product.id]);
        return this.toDetailResponse(product, statsMap.get(product.id.toString()));
    }
    async getProductById(id) {
        const product = await this.prisma.product.findUnique({
            where: { id },
            include: {
                brand: true,
                subcategory: { include: { category: true } },
                inventory: true,
                images: { orderBy: { position: 'asc' } },
                specifications: {
                    include: { specification: true },
                    orderBy: { position: 'asc' },
                },
            },
        });
        if (!product) {
            throw new common_1.NotFoundException(`Producto con ID ${id.toString()} no encontrado.`);
        }
        const statsMap = await this.getReviewStatsMap([product.id]);
        return this.toDetailResponse(product, statsMap.get(product.id.toString()));
    }
    async createProduct(dto) {
        const skuExists = await this.prisma.product.findUnique({ where: { sku: dto.sku.trim() } });
        if (skuExists)
            throw new common_1.ConflictException(`El SKU '${dto.sku}' ya está registrado.`);
        const subcategoryId = BigInt(dto.subcategoryId);
        const subcategory = await this.prisma.subcategory.findUnique({ where: { id: subcategoryId } });
        if (!subcategory)
            throw new common_1.NotFoundException('Subcategoría no encontrada.');
        const brandId = dto.brandId ? BigInt(dto.brandId) : null;
        if (brandId) {
            const brand = await this.prisma.brand.findUnique({ where: { id: brandId } });
            if (!brand)
                throw new common_1.NotFoundException('Marca no encontrada.');
        }
        const imageUrl = dto.imagen_url.trim();
        const imagesToCreate = dto.images && dto.images.length > 0
            ? dto.images.map((img, idx) => ({
                url: img.url,
                altText: img.altText ?? dto.name.trim(),
                position: img.position ?? idx,
            }))
            : [{ url: imageUrl, altText: dto.name.trim(), position: 0 }];
        const product = await this.prisma.product.create({
            data: {
                subcategoryId,
                brandId,
                sku: dto.sku.trim(),
                name: dto.name.trim(),
                imageUrl,
                description: dto.description?.trim(),
                purchasePrice: new client_1.Prisma.Decimal(dto.purchasePrice),
                salePrice: new client_1.Prisma.Decimal(dto.salePrice),
                discount: new client_1.Prisma.Decimal(dto.discount ?? 0),
                weightKg: dto.weightKg ? new client_1.Prisma.Decimal(dto.weightKg) : null,
                warrantyMonths: dto.warrantyMonths,
                status: 'ACTIVO',
                images: { create: imagesToCreate },
                specifications: dto.specifications
                    ? {
                        create: dto.specifications.map((s, idx) => ({
                            specificationId: BigInt(s.specificationId),
                            value: s.value,
                            position: s.position ?? idx,
                        })),
                    }
                    : undefined,
            },
        });
        this.cacheProxy.invalidate('products');
        return this.getProductById(product.id);
    }
    async updateProduct(id, dto) {
        const product = await this.prisma.product.findUnique({ where: { id } });
        if (!product)
            throw new common_1.NotFoundException('Producto no encontrado.');
        const updated = await this.prisma.product.update({
            where: { id },
            data: {
                name: dto.name?.trim(),
                imageUrl: dto.imagen_url?.trim(),
                description: dto.description?.trim(),
                subcategoryId: dto.subcategoryId ? BigInt(dto.subcategoryId) : undefined,
                brandId: dto.brandId ? BigInt(dto.brandId) : undefined,
                purchasePrice: dto.purchasePrice !== undefined ? new client_1.Prisma.Decimal(dto.purchasePrice) : undefined,
                salePrice: dto.salePrice !== undefined ? new client_1.Prisma.Decimal(dto.salePrice) : undefined,
                discount: dto.discount !== undefined ? new client_1.Prisma.Decimal(dto.discount) : undefined,
                weightKg: dto.weightKg !== undefined ? new client_1.Prisma.Decimal(dto.weightKg) : undefined,
                warrantyMonths: dto.warrantyMonths,
                status: dto.status,
            },
        });
        this.cacheProxy.invalidate('products');
        return this.getProductById(updated.id);
    }
    async deactivateProduct(id) {
        const product = await this.prisma.product.findUnique({ where: { id } });
        if (!product)
            throw new common_1.NotFoundException('Producto no encontrado.');
        await this.prisma.product.update({
            where: { id },
            data: { status: 'INACTIVO' },
        });
        this.cacheProxy.invalidate('products');
        return { message: `Producto '${product.name}' desactivado exitosamente.` };
    }
    toCategoryResponse(c) {
        return {
            id: c.id.toString(),
            name: c.name,
            description: c.description,
            imagen_url: c.imageUrl ?? null,
            active: c.active,
            createdAt: c.createdAt?.toISOString?.() ?? undefined,
        };
    }
    async getReviewStatsMap(productIds) {
        const map = new Map();
        if (!productIds.length)
            return map;
        const rows = await this.prisma.productReview.groupBy({
            by: ['productId'],
            where: {
                productId: { in: productIds },
                status: 'PUBLICADA',
            },
            _avg: { rating: true },
            _count: { _all: true },
        });
        for (const r of rows) {
            map.set(r.productId.toString(), {
                average: r._avg.rating ? Number(Number(r._avg.rating).toFixed(1)) : 0,
                count: r._count._all,
            });
        }
        return map;
    }
    toSummaryResponse(p, reviewStats) {
        const sale = new money_vo_1.Money(p.salePrice.toString());
        const discountPct = parseFloat(p.discount?.toString() || '0');
        const discountAmount = sale.percentage(discountPct);
        const finalPrice = sale.subtract(discountAmount);
        const available = p.inventory ? Math.max(0, p.inventory.stock - p.inventory.reservedStock) : 0;
        const minimumStock = p.inventory ? p.inventory.minimumStock : 5;
        const resolvedImage = p.imageUrl ?? p.images?.[0]?.url ?? null;
        return {
            id: p.id.toString(),
            sku: p.sku,
            name: p.name,
            imagen_url: resolvedImage,
            purchasePrice: p.purchasePrice?.toString?.() ?? '0.00',
            salePrice: sale.toString(),
            discount: discountPct.toFixed(2),
            finalPrice: finalPrice.toString(),
            brand: p.brand?.name ?? null,
            brandId: p.brandId ? p.brandId.toString() : null,
            category: p.subcategory?.category?.name ?? '',
            categoryId: p.subcategory?.categoryId ? p.subcategory.categoryId.toString() : '',
            subcategory: p.subcategory?.name ?? '',
            subcategoryId: p.subcategoryId ? p.subcategoryId.toString() : '',
            mainImageUrl: resolvedImage,
            availableStock: available,
            minimumStock,
            status: p.status ?? 'ACTIVO',
            description: p.description ?? null,
            weightKg: p.weightKg?.toString() ?? null,
            warrantyMonths: p.warrantyMonths ?? null,
            createdAt: p.createdAt?.toISOString?.() ?? undefined,
            rating: reviewStats?.average ?? 0,
            reviewCount: reviewStats?.count ?? 0,
            specifications: Array.isArray(p.specifications)
                ? p.specifications.map((ps) => ({
                    specificationId: ps.specificationId.toString(),
                    name: ps.specification?.name ?? 'Especificación',
                    value: ps.value,
                    group: ps.specification?.group ?? null,
                    unit: ps.specification?.unit ?? null,
                }))
                : undefined,
        };
    }
    toDetailResponse(p, reviewStats) {
        const summary = this.toSummaryResponse(p, reviewStats);
        return {
            ...summary,
            description: p.description,
            weightKg: p.weightKg?.toString() ?? null,
            warrantyMonths: p.warrantyMonths,
            images: (p.images || []).map((img) => ({
                id: img.id.toString(),
                url: img.url,
                altText: img.altText,
                position: img.position,
            })),
            specifications: (p.specifications || []).map((ps) => ({
                specificationId: ps.specificationId.toString(),
                name: ps.specification.name,
                value: ps.value,
                group: ps.specification.group,
                unit: ps.specification.unit,
            })),
        };
    }
};
exports.CatalogService = CatalogService;
exports.CatalogService = CatalogService = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, common_1.Optional)()),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        catalog_cache_proxy_1.CatalogCacheProxy,
        domain_event_bus_service_1.DomainEventBus])
], CatalogService);
//# sourceMappingURL=catalog.service.js.map