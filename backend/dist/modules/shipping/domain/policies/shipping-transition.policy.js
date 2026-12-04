"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShippingTransitionPolicy = void 0;
const order_status_enum_1 = require("../../../orders/domain/enums/order-status.enum");
const shipping_status_enum_1 = require("../enums/shipping-status.enum");
class ShippingTransitionPolicy {
    static canAdvance(current, next, method) {
        switch (current) {
            case shipping_status_enum_1.ShippingStatus.PENDING:
                return next === shipping_status_enum_1.ShippingStatus.PREPARING;
            case shipping_status_enum_1.ShippingStatus.PREPARING:
                return next === shipping_status_enum_1.ShippingStatus.READY;
            case shipping_status_enum_1.ShippingStatus.READY:
                return method === order_status_enum_1.DeliveryMethod.ENVIO
                    ? next === shipping_status_enum_1.ShippingStatus.HANDED_TO_SHALOM
                    : next === shipping_status_enum_1.ShippingStatus.DELIVERED;
            case shipping_status_enum_1.ShippingStatus.HANDED_TO_SHALOM:
                return method === order_status_enum_1.DeliveryMethod.ENVIO && next === shipping_status_enum_1.ShippingStatus.DELIVERED;
            default:
                return false;
        }
    }
}
exports.ShippingTransitionPolicy = ShippingTransitionPolicy;
//# sourceMappingURL=shipping-transition.policy.js.map