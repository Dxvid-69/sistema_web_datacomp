import { DeliveryMethod } from '../../../orders/domain/enums/order-status.enum';
import { ShippingStatus } from '../enums/shipping-status.enum';

export class ShippingTransitionPolicy {
  static canAdvance(
    current: ShippingStatus,
    next: ShippingStatus,
    method: DeliveryMethod,
  ): boolean {
    switch (current) {
      case ShippingStatus.PENDING:
        return next === ShippingStatus.PREPARING;
      case ShippingStatus.PREPARING:
        return next === ShippingStatus.READY;
      case ShippingStatus.READY:
        return method === DeliveryMethod.ENVIO
          ? next === ShippingStatus.HANDED_TO_SHALOM
          : next === ShippingStatus.DELIVERED;
      case ShippingStatus.HANDED_TO_SHALOM:
        return method === DeliveryMethod.ENVIO && next === ShippingStatus.DELIVERED;
      default:
        return false;
    }
  }
}
