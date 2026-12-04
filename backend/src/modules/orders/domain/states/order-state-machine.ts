import { BusinessRuleViolationException } from '../../../../shared/domain/exceptions/domain.exception';
import { OrderState } from '../enums/order-status.enum';

/**
 * Patrón GoF: State.
 * Modela el ciclo de vida del pedido (PENDIENTE -> CONFIRMADO -> COMPLETADO / CANCELADO)
 * encapsulando las transiciones válidas en objetos de estado dedicados.
 */
export interface OrderLifecycleState {
  readonly code: OrderState;
  canTransitionTo(next: OrderState): boolean;
}

class PendingOrderState implements OrderLifecycleState {
  readonly code = OrderState.PENDIENTE;
  canTransitionTo(next: OrderState): boolean {
    return next === OrderState.CONFIRMADO || next === OrderState.CANCELADO;
  }
}

class ConfirmedOrderState implements OrderLifecycleState {
  readonly code = OrderState.CONFIRMADO;
  canTransitionTo(next: OrderState): boolean {
    return next === OrderState.COMPLETADO || next === OrderState.CANCELADO;
  }
}

class CompletedOrderState implements OrderLifecycleState {
  readonly code = OrderState.COMPLETADO;
  canTransitionTo(): boolean {
    return false;
  }
}

class CancelledOrderState implements OrderLifecycleState {
  readonly code = OrderState.CANCELADO;
  canTransitionTo(): boolean {
    return false;
  }
}

export class OrderStateMachine {
  private static readonly states = new Map<OrderState, OrderLifecycleState>([
    [OrderState.PENDIENTE, new PendingOrderState()],
    [OrderState.CONFIRMADO, new ConfirmedOrderState()],
    [OrderState.COMPLETADO, new CompletedOrderState()],
    [OrderState.CANCELADO, new CancelledOrderState()],
  ]);

  static getState(status: OrderState): OrderLifecycleState {
    const state = this.states.get(status);
    if (!state) {
      throw new BusinessRuleViolationException(`Estado de pedido desconocido: ${status}`);
    }
    return state;
  }

  static canTransition(current: OrderState, next: OrderState): boolean {
    const state = this.states.get(current);
    return state ? state.canTransitionTo(next) : false;
  }

  static assertCanTransition(current: OrderState, next: OrderState): void {
    if (!this.canTransition(current, next)) {
      throw new BusinessRuleViolationException(
        `Transición de pedido inválida: no es posible pasar de ${current} a ${next}.`,
      );
    }
  }
}
