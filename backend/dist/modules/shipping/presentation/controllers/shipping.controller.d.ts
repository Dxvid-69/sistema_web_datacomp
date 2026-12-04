import { ShippingService } from '../../application/services/shipping.service';
import { ConfirmDeliveryRequestDto, HandoverShalomRequestDto, ShippingDetailResponseDto } from '../dto/shipping.dto';
import { CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
export declare class ShippingController {
    private readonly shippingService;
    constructor(shippingService: ShippingService);
    listShippings(): Promise<{
        orderId: string;
        orderNumber: string;
        customerName: string;
        deliveryMethod: string;
        pickupLocationId: string | null;
        shalomAgencyId: string | null;
        destinationName: string;
        destinationDepartment: string;
        destinationProvince: string | null;
        destinationDistrict: string | null;
        destinationAddress: string;
        destinationPhone: string | null;
        destinationSchedule: string | null;
        costPayableAtDestination: string | null;
        status: string;
        shalomOrderNumber: string | null;
        shalomCode: string | null;
        agencyOriginName: string | null;
        agencyHandoverAt: string | null;
        customerDeliveredAt: string | null;
        deliveryNote: string | null;
        createdAt: string;
        updatedAt: string;
    }[]>;
    getShipping(orderId: bigint): Promise<ShippingDetailResponseDto>;
    startPreparation(user: CurrentUserPayload, orderId: bigint): Promise<ShippingDetailResponseDto>;
    markReady(user: CurrentUserPayload, orderId: bigint): Promise<ShippingDetailResponseDto>;
    handoverToShalom(user: CurrentUserPayload, orderId: bigint, dto: HandoverShalomRequestDto): Promise<ShippingDetailResponseDto>;
    confirmDelivery(user: CurrentUserPayload, orderId: bigint, dto: ConfirmDeliveryRequestDto): Promise<ShippingDetailResponseDto>;
}
