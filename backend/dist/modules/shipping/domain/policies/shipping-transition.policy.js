"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShippingTransitionPolicy = void 0;
const shipping_state_machine_1 = require("../states/shipping-state-machine");
class ShippingTransitionPolicy {
    static canAdvance(current, next, method) {
        return shipping_state_machine_1.ShippingStateMachine.canAdvance(current, next, method);
    }
}
exports.ShippingTransitionPolicy = ShippingTransitionPolicy;
//# sourceMappingURL=shipping-transition.policy.js.map