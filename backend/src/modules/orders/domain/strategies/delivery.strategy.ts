import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import {
  BusinessRuleViolationException,
  ValidationException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { DeliveryMethod } from '../enums/order-status.enum';
import { CreateCheckoutRequestDto } from '../../presentation/dto/checkout.dto';

export interface ResolvedDeliveryDestination {
  deliveryMethod: DeliveryMethod;
  pickupLocationId: bigint | null;
  shalomAgencyId: bigint | null;
  destinationName: string;
  destinationDepartment: string;
  destinationProvince: string | null;
  destinationDistrict: string | null;
  destinationAddress: string;
  destinationPhone: string | null;
  destinationSchedule: string | null;
  shippingCost: number;
}

/**
 * Patrón GoF: Strategy.
 * Encapsula las reglas de validación, resolución de destino y cálculo de flete
 * para cada modalidad de entrega (RETIRO en sede vs ENVIO por agencia Shalom).
 */
export interface DeliveryStrategy {
  supports(method: DeliveryMethod): boolean;
  resolve(dto: CreateCheckoutRequestDto): Promise<ResolvedDeliveryDestination>;
}

@Injectable()
export class PickupStoreDeliveryStrategy implements DeliveryStrategy {
  constructor(private readonly prisma: PrismaService) {}

  supports(method: DeliveryMethod): boolean {
    return method === DeliveryMethod.RETIRO;
  }

  async resolve(dto: CreateCheckoutRequestDto): Promise<ResolvedDeliveryDestination> {
    if (!dto.pickupLocationId) {
      throw new ValidationException('pickupLocationId is required when deliveryMethod is RETIRO');
    }
    if (dto.shalomAgencyId) {
      throw new ValidationException('shalomAgencyId cannot be provided when deliveryMethod is RETIRO');
    }

    const pickupLocationId = BigInt(dto.pickupLocationId);
    const location = await this.prisma.pickupLocation.findUnique({
      where: { id: pickupLocationId },
    });

    if (!location || !location.active) {
      throw new BusinessRuleViolationException('Pickup location is inactive or invalid');
    }

    return {
      deliveryMethod: DeliveryMethod.RETIRO,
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
}

@Injectable()
export class ShalomAgencyDeliveryStrategy implements DeliveryStrategy {
  constructor(private readonly prisma: PrismaService) {}

  supports(method: DeliveryMethod): boolean {
    return method === DeliveryMethod.ENVIO;
  }

  async resolve(dto: CreateCheckoutRequestDto): Promise<ResolvedDeliveryDestination> {
    if (!dto.shalomAgencyId) {
      throw new ValidationException('shalomAgencyId is required when deliveryMethod is ENVIO');
    }
    if (dto.pickupLocationId) {
      throw new ValidationException('pickupLocationId cannot be provided when deliveryMethod is ENVIO');
    }

    const shalomAgencyId = BigInt(dto.shalomAgencyId);
    const agency = await this.prisma.shalomAgency.findUnique({
      where: { id: shalomAgencyId },
    });

    if (!agency || !agency.active) {
      throw new BusinessRuleViolationException('Shalom agency is inactive or invalid');
    }

    return {
      deliveryMethod: DeliveryMethod.ENVIO,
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
}

@Injectable()
export class DeliveryStrategyResolver {
  private readonly strategies: DeliveryStrategy[];

  constructor(
    pickupStrategy: PickupStoreDeliveryStrategy,
    shalomStrategy: ShalomAgencyDeliveryStrategy,
  ) {
    this.strategies = [pickupStrategy, shalomStrategy];
  }

  resolveStrategy(method: DeliveryMethod): DeliveryStrategy {
    const found = this.strategies.find((s) => s.supports(method));
    if (!found) {
      throw new ValidationException(`Modalidad de entrega no soportada: ${method}`);
    }
    return found;
  }
}
