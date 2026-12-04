import { PrismaService } from '../../../../infrastructure/database/prisma.service';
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
export interface DeliveryStrategy {
    supports(method: DeliveryMethod): boolean;
    resolve(dto: CreateCheckoutRequestDto): Promise<ResolvedDeliveryDestination>;
}
export declare class PickupStoreDeliveryStrategy implements DeliveryStrategy {
    private readonly prisma;
    constructor(prisma: PrismaService);
    supports(method: DeliveryMethod): boolean;
    resolve(dto: CreateCheckoutRequestDto): Promise<ResolvedDeliveryDestination>;
}
export declare class ShalomAgencyDeliveryStrategy implements DeliveryStrategy {
    private readonly prisma;
    constructor(prisma: PrismaService);
    supports(method: DeliveryMethod): boolean;
    resolve(dto: CreateCheckoutRequestDto): Promise<ResolvedDeliveryDestination>;
}
export declare class DeliveryStrategyResolver {
    private readonly strategies;
    constructor(pickupStrategy: PickupStoreDeliveryStrategy, shalomStrategy: ShalomAgencyDeliveryStrategy);
    resolveStrategy(method: DeliveryMethod): DeliveryStrategy;
}
