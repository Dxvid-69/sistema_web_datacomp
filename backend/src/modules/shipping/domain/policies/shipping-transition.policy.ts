import { DeliveryMethod } from '../../../orders/domain/enums/order-status.enum';
import { ShippingStatus } from '../enums/shipping-status.enum';
import { ShippingStateMachine } from '../states/shipping-state-machine';

export class ShippingTransitionPolicy {
  static canAdvance(
    current: ShippingStatus,
    next: ShippingStatus,
    method: DeliveryMethod,
  ): boolean {
    return ShippingStateMachine.canAdvance(current, next, method);
  }
}
