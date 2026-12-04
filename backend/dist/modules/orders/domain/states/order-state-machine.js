"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderStateMachine = void 0;
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
const order_status_enum_1 = require("../enums/order-status.enum");
class PendingOrderState {
    code = order_status_enum_1.OrderState.PENDIENTE;
    canTransitionTo(next) {
        return next === order_status_enum_1.OrderState.CONFIRMADO || next === order_status_enum_1.OrderState.CANCELADO;
    }
}
class ConfirmedOrderState {
    code = order_status_enum_1.OrderState.CONFIRMADO;
    canTransitionTo(next) {
        return next === order_status_enum_1.OrderState.COMPLETADO || next === order_status_enum_1.OrderState.CANCELADO;
    }
}
class CompletedOrderState {
    code = order_status_enum_1.OrderState.COMPLETADO;
    canTransitionTo() {
        return false;
    }
}
class CancelledOrderState {
    code = order_status_enum_1.OrderState.CANCELADO;
    canTransitionTo() {
        return false;
    }
}
class OrderStateMachine {
    static states = new Map([
        [order_status_enum_1.OrderState.PENDIENTE, new PendingOrderState()],
        [order_status_enum_1.OrderState.CONFIRMADO, new ConfirmedOrderState()],
        [order_status_enum_1.OrderState.COMPLETADO, new CompletedOrderState()],
        [order_status_enum_1.OrderState.CANCELADO, new CancelledOrderState()],
    ]);
    static getState(status) {
        const state = this.states.get(status);
        if (!state) {
            throw new domain_exception_1.BusinessRuleViolationException(`Estado de pedido desconocido: ${status}`);
        }
        return state;
    }
    static canTransition(current, next) {
        const state = this.states.get(current);
        return state ? state.canTransitionTo(next) : false;
    }
    static assertCanTransition(current, next) {
        if (!this.canTransition(current, next)) {
            throw new domain_exception_1.BusinessRuleViolationException(`Transición de pedido inválida: no es posible pasar de ${current} a ${next}.`);
        }
    }
}
exports.OrderStateMachine = OrderStateMachine;
//# sourceMappingURL=order-state-machine.js.map