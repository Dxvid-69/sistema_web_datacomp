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
exports.DestinationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
let DestinationsService = class DestinationsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async listPickupLocations(onlyActive = true) {
        const locations = await this.prisma.pickupLocation.findMany({
            where: onlyActive ? { active: true } : undefined,
            orderBy: onlyActive ? { name: 'asc' } : [{ createdAt: 'desc' }, { id: 'desc' }],
        });
        return locations.map((l) => ({
            id: l.id.toString(),
            name: l.name,
            department: l.department,
            province: l.province,
            district: l.district,
            address: l.address,
            reference: l.reference ?? undefined,
            phone: l.phone ?? undefined,
            schedule: l.schedule ?? undefined,
            active: l.active,
            createdAt: l.createdAt?.toISOString?.() ?? undefined,
        }));
    }
    async createPickupLocation(dto) {
        const created = await this.prisma.pickupLocation.create({
            data: {
                name: dto.name,
                department: dto.department,
                province: dto.province,
                district: dto.district,
                address: dto.address,
                reference: dto.reference,
                phone: dto.phone,
                schedule: dto.schedule,
                active: true,
            },
        });
        return {
            id: created.id.toString(),
            name: created.name,
            department: created.department,
            province: created.province,
            district: created.district,
            address: created.address,
            reference: created.reference ?? undefined,
            phone: created.phone ?? undefined,
            schedule: created.schedule ?? undefined,
            active: created.active,
        };
    }
    async updatePickupLocation(id, dto) {
        const exists = await this.prisma.pickupLocation.findUnique({ where: { id } });
        if (!exists)
            throw new domain_exception_1.EntityNotFoundException('PickupLocation', id.toString());
        const updated = await this.prisma.pickupLocation.update({
            where: { id },
            data: {
                name: dto.name,
                department: dto.department,
                province: dto.province,
                district: dto.district,
                address: dto.address,
                reference: dto.reference,
                phone: dto.phone,
                schedule: dto.schedule,
                active: dto.active,
            },
        });
        return {
            id: updated.id.toString(),
            name: updated.name,
            department: updated.department,
            province: updated.province,
            district: updated.district,
            address: updated.address,
            reference: updated.reference ?? undefined,
            phone: updated.phone ?? undefined,
            schedule: updated.schedule ?? undefined,
            active: updated.active,
        };
    }
    async listShalomAgencies(onlyActive = true) {
        const agencies = await this.prisma.shalomAgency.findMany({
            where: onlyActive ? { active: true } : undefined,
            orderBy: onlyActive ? [{ department: 'asc' }, { name: 'asc' }] : { id: 'desc' },
        });
        return agencies.map((a) => ({
            id: a.id.toString(),
            externalCode: a.externalCode ?? undefined,
            name: a.name,
            department: a.department,
            province: a.province ?? undefined,
            district: a.district ?? undefined,
            address: a.address,
            phone: a.phone ?? undefined,
            schedule: a.schedule ?? undefined,
            active: a.active,
        }));
    }
    async createShalomAgency(dto) {
        const created = await this.prisma.shalomAgency.create({
            data: {
                externalCode: dto.externalCode,
                name: dto.name,
                department: dto.department,
                province: dto.province,
                district: dto.district,
                address: dto.address,
                phone: dto.phone,
                schedule: dto.schedule,
                active: true,
            },
        });
        return {
            id: created.id.toString(),
            externalCode: created.externalCode ?? undefined,
            name: created.name,
            department: created.department,
            province: created.province ?? undefined,
            district: created.district ?? undefined,
            address: created.address,
            phone: created.phone ?? undefined,
            schedule: created.schedule ?? undefined,
            active: created.active,
        };
    }
    async updateShalomAgency(id, dto) {
        const exists = await this.prisma.shalomAgency.findUnique({ where: { id } });
        if (!exists)
            throw new domain_exception_1.EntityNotFoundException('ShalomAgency', id.toString());
        const updated = await this.prisma.shalomAgency.update({
            where: { id },
            data: {
                externalCode: dto.externalCode,
                name: dto.name,
                department: dto.department,
                province: dto.province,
                district: dto.district,
                address: dto.address,
                phone: dto.phone,
                schedule: dto.schedule,
                active: dto.active,
            },
        });
        return {
            id: updated.id.toString(),
            externalCode: updated.externalCode ?? undefined,
            name: updated.name,
            department: updated.department,
            province: updated.province ?? undefined,
            district: updated.district ?? undefined,
            address: updated.address,
            phone: updated.phone ?? undefined,
            schedule: updated.schedule ?? undefined,
            active: updated.active,
        };
    }
};
exports.DestinationsService = DestinationsService;
exports.DestinationsService = DestinationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DestinationsService);
//# sourceMappingURL=destinations.service.js.map