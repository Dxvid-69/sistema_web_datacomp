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
exports.SuppliersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
let SuppliersService = class SuppliersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createSupplier(dto) {
        if (dto.ruc) {
            const existing = await this.prisma.supplier.findUnique({ where: { ruc: dto.ruc } });
            if (existing)
                throw new common_1.ConflictException(`El proveedor con RUC ${dto.ruc} ya existe.`);
        }
        const supplier = await this.prisma.supplier.create({
            data: {
                name: dto.name.trim(),
                ruc: dto.ruc?.trim(),
                phone: dto.phone?.trim(),
                email: dto.email?.trim().toLowerCase(),
                address: dto.address?.trim(),
                contact: dto.contact?.trim(),
                active: true,
            },
        });
        return this.toResponse(supplier);
    }
    async listSuppliers(pagination) {
        const [total, suppliers] = await Promise.all([
            this.prisma.supplier.count(),
            this.prisma.supplier.findMany({
                skip: pagination.skip,
                take: pagination.limit,
                orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            }),
        ]);
        return {
            data: suppliers.map((s) => this.toResponse(s)),
            meta: {
                page: pagination.page,
                limit: pagination.limit,
                total,
                totalPages: Math.ceil(total / pagination.limit),
            },
        };
    }
    async getSupplierById(id) {
        const supplier = await this.prisma.supplier.findUnique({ where: { id } });
        if (!supplier)
            throw new common_1.NotFoundException(`Proveedor con ID ${id.toString()} no encontrado.`);
        return this.toResponse(supplier);
    }
    async updateSupplier(id, dto) {
        const supplier = await this.prisma.supplier.findUnique({ where: { id } });
        if (!supplier)
            throw new common_1.NotFoundException(`Proveedor con ID ${id.toString()} no encontrado.`);
        const updated = await this.prisma.supplier.update({
            where: { id },
            data: {
                name: dto.name?.trim(),
                phone: dto.phone?.trim(),
                email: dto.email?.trim().toLowerCase(),
                address: dto.address?.trim(),
                contact: dto.contact?.trim(),
                active: dto.active,
            },
        });
        return this.toResponse(updated);
    }
    toResponse(s) {
        return {
            id: s.id.toString(),
            name: s.name,
            ruc: s.ruc,
            phone: s.phone,
            email: s.email,
            address: s.address,
            contact: s.contact,
            active: s.active,
            createdAt: s.createdAt.toISOString(),
        };
    }
};
exports.SuppliersService = SuppliersService;
exports.SuppliersService = SuppliersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SuppliersService);
//# sourceMappingURL=suppliers.service.js.map