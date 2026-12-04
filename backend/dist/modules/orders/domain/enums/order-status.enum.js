"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConsigneeDocumentType = exports.BillingDocumentType = exports.ReceiptType = exports.DeliveryMethod = exports.OrderState = void 0;
var OrderState;
(function (OrderState) {
    OrderState["PENDIENTE"] = "PENDIENTE";
    OrderState["CONFIRMADO"] = "CONFIRMADO";
    OrderState["CANCELADO"] = "CANCELADO";
    OrderState["COMPLETADO"] = "COMPLETADO";
})(OrderState || (exports.OrderState = OrderState = {}));
var DeliveryMethod;
(function (DeliveryMethod) {
    DeliveryMethod["RETIRO"] = "RETIRO";
    DeliveryMethod["ENVIO"] = "ENVIO";
})(DeliveryMethod || (exports.DeliveryMethod = DeliveryMethod = {}));
var ReceiptType;
(function (ReceiptType) {
    ReceiptType["BOLETA"] = "BOLETA";
    ReceiptType["FACTURA"] = "FACTURA";
})(ReceiptType || (exports.ReceiptType = ReceiptType = {}));
var BillingDocumentType;
(function (BillingDocumentType) {
    BillingDocumentType["DNI"] = "DNI";
    BillingDocumentType["CE"] = "CE";
    BillingDocumentType["RUC"] = "RUC";
})(BillingDocumentType || (exports.BillingDocumentType = BillingDocumentType = {}));
var ConsigneeDocumentType;
(function (ConsigneeDocumentType) {
    ConsigneeDocumentType["DNI"] = "DNI";
    ConsigneeDocumentType["CE"] = "CE";
    ConsigneeDocumentType["PASAPORTE"] = "PASAPORTE";
})(ConsigneeDocumentType || (exports.ConsigneeDocumentType = ConsigneeDocumentType = {}));
//# sourceMappingURL=order-status.enum.js.map