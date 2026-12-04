import { OrderState } from '../enums/order-status.enum';
export interface OrderLifecycleState {
    readonly code: OrderState;
    canTransitionTo(next: OrderState): boolean;
}
export declare class OrderStateMachine {
    private static readonly states;
    static getState(status: OrderState): OrderLifecycleState;
    static canTransition(current: OrderState, next: OrderState): boolean;
    static assertCanTransition(current: OrderState, next: OrderState): void;
}
