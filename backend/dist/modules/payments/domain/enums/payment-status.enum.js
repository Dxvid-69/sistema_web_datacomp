"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RefundState = exports.PaymentState = void 0;
var PaymentState;
(function (PaymentState) {
    PaymentState["PENDIENTE"] = "PENDIENTE";
    PaymentState["PAGADO"] = "PAGADO";
    PaymentState["FALLIDO"] = "FALLIDO";
    PaymentState["CANCELADO"] = "CANCELADO";
    PaymentState["REEMBOLSADO"] = "REEMBOLSADO";
})(PaymentState || (exports.PaymentState = PaymentState = {}));
var RefundState;
(function (RefundState) {
    RefundState["PENDIENTE"] = "PENDIENTE";
    RefundState["PROCESANDO"] = "PROCESANDO";
    RefundState["EXITOSO"] = "EXITOSO";
    RefundState["FALLIDO"] = "FALLIDO";
})(RefundState || (exports.RefundState = RefundState = {}));
//# sourceMappingURL=payment-status.enum.js.map