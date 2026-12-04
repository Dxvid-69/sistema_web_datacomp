import { BusinessRuleViolationException } from '../../../../shared/domain/exceptions/domain.exception';
import { DeliveryMethod } from '../../../orders/domain/enums/order-status.enum';
import { ShippingStatus } from '../enums/shipping-status.enum';

/**
 * Patrón GoF: State.
 * Modela cada estado logístico como un objeto autónomo responsable de validar
 * sus transiciones permitidas según la modalidad de entrega (RETIRO o ENVIO).
 */
export interface ShippingState {
  readonly code: ShippingStatus;
  canTransitionTo(next: ShippingStatus, method: DeliveryMethod): boolean;
  validateTransitionData?(next: ShippingStatus, payload?: Record<string, unknown>): void;
}

class PendingShippingState implements ShippingState {
  readonly code = ShippingStatus.PENDING;
  canTransitionTo(next: ShippingStatus): boolean {
    return next === ShippingStatus.PREPARING || next === ShippingStatus.CANCELLED;
  }
}

class PreparingShippingState implements ShippingState {
  readonly code = ShippingStatus.PREPARING;
  canTransitionTo(next: ShippingStatus): boolean {
    return next === ShippingStatus.READY || next === ShippingStatus.CANCELLED;
  }
}

class ReadyShippingState implements ShippingState {
  readonly code = ShippingStatus.READY;
  canTransitionTo(next: ShippingStatus, method: DeliveryMethod): boolean {
    if (next === ShippingStatus.CANCELLED) return true;
    return method === DeliveryMethod.ENVIO
      ? next === ShippingStatus.HANDED_TO_SHALOM
      : next === ShippingStatus.DELIVERED;
  }

  validateTransitionData(next: ShippingStatus, payload?: Record<string, unknown>): void {
    if (next === ShippingStatus.HANDED_TO_SHALOM && payload) {
      if (!payload.shalomOrderNumber || !payload.shalomCode) {
        throw new BusinessRuleViolationException(
          'La entrega a agencia Shalom requiere número de orden y código Shalom.',
        );
      }
    }
  }
}

class HandedToShalomState implements ShippingState {
  readonly code = ShippingStatus.HANDED_TO_SHALOM;
  canTransitionTo(next: ShippingStatus, method: DeliveryMethod): boolean {
    return method === DeliveryMethod.ENVIO && next === ShippingStatus.DELIVERED;
  }
}

class DeliveredShippingState implements ShippingState {
  readonly code = ShippingStatus.DELIVERED;
  canTransitionTo(): boolean {
    return false;
  }
}

class CancelledShippingState implements ShippingState {
  readonly code = ShippingStatus.CANCELLED;
  canTransitionTo(): boolean {
    return false;
  }
}

export class ShippingStateMachine {
  private static readonly states = new Map<ShippingStatus, ShippingState>([
    [ShippingStatus.PENDING, new PendingShippingState()],
    [ShippingStatus.PREPARING, new PreparingShippingState()],
    [ShippingStatus.READY, new ReadyShippingState()],
    [ShippingStatus.HANDED_TO_SHALOM, new HandedToShalomState()],
    [ShippingStatus.DELIVERED, new DeliveredShippingState()],
    [ShippingStatus.CANCELLED, new CancelledShippingState()],
  ]);

  static getState(status: ShippingStatus): ShippingState {
    const state = this.states.get(status);
    if (!state) {
      throw new BusinessRuleViolationException(`Estado de envío desconocido: ${status}`);
    }
    return state;
  }

  static canAdvance(
    current: ShippingStatus,
    next: ShippingStatus,
    method: DeliveryMethod,
  ): boolean {
    const state = this.states.get(current);
    if (!state) return false;
    return state.canTransitionTo(next, method);
  }

  static assertCanAdvance(
    current: ShippingStatus,
    next: ShippingStatus,
    method: DeliveryMethod,
    payload?: Record<string, unknown>,
  ): void {
    const state = this.getState(current);
    if (!state.canTransitionTo(next, method)) {
      throw new BusinessRuleViolationException(
        `Transición logística inválida de ${current} a ${next} para modalidad ${method}.`,
      );
    }
    state.validateTransitionData?.(next, payload);
  }
}
