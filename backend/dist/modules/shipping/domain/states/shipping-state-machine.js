"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShippingStateMachine = void 0;
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
const order_status_enum_1 = require("../../../orders/domain/enums/order-status.enum");
const shipping_status_enum_1 = require("../enums/shipping-status.enum");
class PendingShippingState {
    code = shipping_status_enum_1.ShippingStatus.PENDING;
    canTransitionTo(next) {
        return next === shipping_status_enum_1.ShippingStatus.PREPARING || next === shipping_status_enum_1.ShippingStatus.CANCELLED;
    }
}
class PreparingShippingState {
    code = shipping_status_enum_1.ShippingStatus.PREPARING;
    canTransitionTo(next) {
        return next === shipping_status_enum_1.ShippingStatus.READY || next === shipping_status_enum_1.ShippingStatus.CANCELLED;
    }
}
class ReadyShippingState {
    code = shipping_status_enum_1.ShippingStatus.READY;
    canTransitionTo(next, method) {
        if (next === shipping_status_enum_1.ShippingStatus.CANCELLED)
            return true;
        return method === order_status_enum_1.DeliveryMethod.ENVIO
            ? next === shipping_status_enum_1.ShippingStatus.HANDED_TO_SHALOM
            : next === shipping_status_enum_1.ShippingStatus.DELIVERED;
    }
    validateTransitionData(next, payload) {
        if (next === shipping_status_enum_1.ShippingStatus.HANDED_TO_SHALOM && payload) {
            if (!payload.shalomOrderNumber || !payload.shalomCode) {
                throw new domain_exception_1.BusinessRuleViolationException('La entrega a agencia Shalom requiere número de orden y código Shalom.');
            }
        }
    }
}
class HandedToShalomState {
    code = shipping_status_enum_1.ShippingStatus.HANDED_TO_SHALOM;
    canTransitionTo(next, method) {
        return method === order_status_enum_1.DeliveryMethod.ENVIO && next === shipping_status_enum_1.ShippingStatus.DELIVERED;
    }
}
class DeliveredShippingState {
    code = shipping_status_enum_1.ShippingStatus.DELIVERED;
    canTransitionTo() {
        return false;
    }
}
class CancelledShippingState {
    code = shipping_status_enum_1.ShippingStatus.CANCELLED;
    canTransitionTo() {
        return false;
    }
}
class ShippingStateMachine {
    static states = new Map([
        [shipping_status_enum_1.ShippingStatus.PENDING, new PendingShippingState()],
        [shipping_status_enum_1.ShippingStatus.PREPARING, new PreparingShippingState()],
        [shipping_status_enum_1.ShippingStatus.READY, new ReadyShippingState()],
        [shipping_status_enum_1.ShippingStatus.HANDED_TO_SHALOM, new HandedToShalomState()],
        [shipping_status_enum_1.ShippingStatus.DELIVERED, new DeliveredShippingState()],
        [shipping_status_enum_1.ShippingStatus.CANCELLED, new CancelledShippingState()],
    ]);
    static getState(status) {
        const state = this.states.get(status);
        if (!state) {
            throw new domain_exception_1.BusinessRuleViolationException(`Estado de envío desconocido: ${status}`);
        }
        return state;
    }
    static canAdvance(current, next, method) {
        const state = this.states.get(current);
        if (!state)
            return false;
        return state.canTransitionTo(next, method);
    }
    static assertCanAdvance(current, next, method, payload) {
        const state = this.getState(current);
        if (!state.canTransitionTo(next, method)) {
            throw new domain_exception_1.BusinessRuleViolationException(`Transición logística inválida de ${current} a ${next} para modalidad ${method}.`);
        }
        state.validateTransitionData?.(next, payload);
    }
}
exports.ShippingStateMachine = ShippingStateMachine;
//# sourceMappingURL=shipping-state-machine.js.map