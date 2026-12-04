import { DeliveryMethod } from '../../../orders/domain/enums/order-status.enum';
import { ShippingStatus } from '../enums/shipping-status.enum';
export interface ShippingState {
    readonly code: ShippingStatus;
    canTransitionTo(next: ShippingStatus, method: DeliveryMethod): boolean;
    validateTransitionData?(next: ShippingStatus, payload?: Record<string, unknown>): void;
}
export declare class ShippingStateMachine {
    private static readonly states;
    static getState(status: ShippingStatus): ShippingState;
    static canAdvance(current: ShippingStatus, next: ShippingStatus, method: DeliveryMethod): boolean;
    static assertCanAdvance(current: ShippingStatus, next: ShippingStatus, method: DeliveryMethod, payload?: Record<string, unknown>): void;
}
