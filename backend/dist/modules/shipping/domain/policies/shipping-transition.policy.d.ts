import { DeliveryMethod } from '../../../orders/domain/enums/order-status.enum';
import { ShippingStatus } from '../enums/shipping-status.enum';
export declare class ShippingTransitionPolicy {
    static canAdvance(current: ShippingStatus, next: ShippingStatus, method: DeliveryMethod): boolean;
}
