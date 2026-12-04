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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const document_number_vo_1 = require("../../../../shared/domain/value-objects/document-number.vo");
let CustomersService = class CustomersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getProfile(customerId) {
        const customer = await this.prisma.customer.findUnique({
            where: { id: customerId },
        });
        if (!customer) {
            throw new common_1.NotFoundException(`Cliente no encontrado.`);
        }
        return this.toResponse(customer);
    }
    async updateProfile(customerId, dto) {
        const customer = await this.prisma.customer.findUnique({ where: { id: customerId } });
        if (!customer) {
            throw new common_1.NotFoundException(`Cliente no encontrado.`);
        }
        const docType = dto.documentType ?? customer.documentType;
        const docNum = dto.documentNumber ?? customer.documentNumber;
        if (docType && docNum) {
            new document_number_vo_1.DocumentNumber(docType, docNum);
        }
        else if (docType || docNum) {
            throw new common_1.BadRequestException('Debe proporcionar conjuntamente tipo y número de documento.');
        }
        const updated = await this.prisma.customer.update({
            where: { id: customerId },
            data: {
                name: dto.name?.trim(),
                phone: dto.phone?.trim(),
                documentType: docType,
                documentNumber: docNum,
            },
        });
        return this.toResponse(updated);
    }
    async listFavorites(customerId) {
        const favorites = await this.prisma.favorite.findMany({
            where: { customerId },
            include: { product: true },
            orderBy: { createdAt: 'desc' },
        });
        return favorites.map((f) => ({
            id: f.product.id.toString(),
            sku: f.product.sku,
            name: f.product.name,
            imagen_url: f.product.imageUrl ?? null,
            price: f.product.salePrice.toString(),
            discount: f.product.discount.toString(),
            addedAt: f.createdAt.toISOString(),
        }));
    }
    async addFavorite(customerId, productId) {
        const product = await this.prisma.product.findUnique({ where: { id: productId } });
        if (!product) {
            throw new common_1.NotFoundException(`Producto no encontrado.`);
        }
        await this.prisma.favorite.upsert({
            where: {
                customerId_productId: { customerId, productId },
            },
            update: {},
            create: { customerId, productId },
        });
        return { message: 'Producto agregado a favoritos.' };
    }
    async removeFavorite(customerId, productId) {
        await this.prisma.favorite.deleteMany({
            where: { customerId, productId },
        });
        return { message: 'Producto removido de favoritos.' };
    }
    async listCustomersAdmin(pagination) {
        const [total, customers] = await Promise.all([
            this.prisma.customer.count(),
            this.prisma.customer.findMany({
                skip: pagination.skip,
                take: pagination.limit,
                orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            }),
        ]);
        return {
            data: customers.map((c) => this.toResponse(c)),
            meta: {
                page: pagination.page,
                limit: pagination.limit,
                total,
                totalPages: Math.ceil(total / pagination.limit),
            },
        };
    }
    toResponse(c) {
        return {
            id: c.id.toString(),
            name: c.name,
            email: c.email,
            phone: c.phone,
            documentType: c.documentType,
            documentNumber: c.documentNumber,
            registered: c.registered,
            active: c.active,
            createdAt: c.createdAt.toISOString(),
        };
    }
};
exports.CustomersService = CustomersService;
exports.CustomersService = CustomersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CustomersService);
//# sourceMappingURL=customers.service.js.map