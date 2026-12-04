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
exports.DeliveryStrategyResolver = exports.ShalomAgencyDeliveryStrategy = exports.PickupStoreDeliveryStrategy = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
const order_status_enum_1 = require("../enums/order-status.enum");
let PickupStoreDeliveryStrategy = class PickupStoreDeliveryStrategy {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    supports(method) {
        return method === order_status_enum_1.DeliveryMethod.RETIRO;
    }
    async resolve(dto) {
        if (!dto.pickupLocationId) {
            throw new domain_exception_1.ValidationException('pickupLocationId is required when deliveryMethod is RETIRO');
        }
        if (dto.shalomAgencyId) {
            throw new domain_exception_1.ValidationException('shalomAgencyId cannot be provided when deliveryMethod is RETIRO');
        }
        const pickupLocationId = BigInt(dto.pickupLocationId);
        const location = await this.prisma.pickupLocation.findUnique({
            where: { id: pickupLocationId },
        });
        if (!location || !location.active) {
            throw new domain_exception_1.BusinessRuleViolationException('Pickup location is inactive or invalid');
        }
        return {
            deliveryMethod: order_status_enum_1.DeliveryMethod.RETIRO,
            pickupLocationId,
            shalomAgencyId: null,
            destinationName: location.name,
            destinationDepartment: location.department,
            destinationProvince: location.province,
            destinationDistrict: location.district,
            destinationAddress: location.address,
            destinationPhone: location.phone,
            destinationSchedule: location.schedule,
            shippingCost: 0,
        };
    }
};
exports.PickupStoreDeliveryStrategy = PickupStoreDeliveryStrategy;
exports.PickupStoreDeliveryStrategy = PickupStoreDeliveryStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PickupStoreDeliveryStrategy);
let ShalomAgencyDeliveryStrategy = class ShalomAgencyDeliveryStrategy {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    supports(method) {
        return method === order_status_enum_1.DeliveryMethod.ENVIO;
    }
    async resolve(dto) {
        if (!dto.shalomAgencyId) {
            throw new domain_exception_1.ValidationException('shalomAgencyId is required when deliveryMethod is ENVIO');
        }
        if (dto.pickupLocationId) {
            throw new domain_exception_1.ValidationException('pickupLocationId cannot be provided when deliveryMethod is ENVIO');
        }
        const shalomAgencyId = BigInt(dto.shalomAgencyId);
        const agency = await this.prisma.shalomAgency.findUnique({
            where: { id: shalomAgencyId },
        });
        if (!agency || !agency.active) {
            throw new domain_exception_1.BusinessRuleViolationException('Shalom agency is inactive or invalid');
        }
        return {
            deliveryMethod: order_status_enum_1.DeliveryMethod.ENVIO,
            pickupLocationId: null,
            shalomAgencyId,
            destinationName: agency.name,
            destinationDepartment: agency.department,
            destinationProvince: agency.province,
            destinationDistrict: agency.district,
            destinationAddress: agency.address,
            destinationPhone: agency.phone,
            destinationSchedule: agency.schedule,
            shippingCost: 0,
        };
    }
};
exports.ShalomAgencyDeliveryStrategy = ShalomAgencyDeliveryStrategy;
exports.ShalomAgencyDeliveryStrategy = ShalomAgencyDeliveryStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ShalomAgencyDeliveryStrategy);
let DeliveryStrategyResolver = class DeliveryStrategyResolver {
    strategies;
    constructor(pickupStrategy, shalomStrategy) {
        this.strategies = [pickupStrategy, shalomStrategy];
    }
    resolveStrategy(method) {
        const found = this.strategies.find((s) => s.supports(method));
        if (!found) {
            throw new domain_exception_1.ValidationException(`Modalidad de entrega no soportada: ${method}`);
        }
        return found;
    }
};
exports.DeliveryStrategyResolver = DeliveryStrategyResolver;
exports.DeliveryStrategyResolver = DeliveryStrategyResolver = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [PickupStoreDeliveryStrategy,
        ShalomAgencyDeliveryStrategy])
], DeliveryStrategyResolver);
//# sourceMappingURL=delivery.strategy.js.map