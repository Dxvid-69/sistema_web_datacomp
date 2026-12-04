"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReceiptIssuerFactory = exports.NotaVentaIssuer = exports.BoletaIssuer = exports.FacturaIssuer = void 0;
const common_1 = require("@nestjs/common");
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
class FacturaIssuer {
    receiptType = 'FACTURA';
    getDocumentTitle() {
        return 'FACTURA ELECTRÓNICA';
    }
    validateCustomerDocument(docType, docNumber, taxAddress) {
        if (docType !== 'RUC' || !/^(10|20)\d{9}$/.test(docNumber)) {
            throw new domain_exception_1.BusinessRuleViolationException('La Factura Electrónica requiere un RUC válido de 11 dígitos.');
        }
        if (!taxAddress?.trim()) {
            throw new domain_exception_1.BusinessRuleViolationException('La Factura Electrónica requiere dirección fiscal del receptor.');
        }
    }
}
exports.FacturaIssuer = FacturaIssuer;
class BoletaIssuer {
    receiptType = 'BOLETA';
    getDocumentTitle() {
        return 'BOLETA DE VENTA ELECTRÓNICA';
    }
    validateCustomerDocument(docType, docNumber) {
        if (docType === 'DNI' && !/^\d{8}$/.test(docNumber)) {
            throw new domain_exception_1.BusinessRuleViolationException('La Boleta con DNI requiere 8 dígitos.');
        }
    }
}
exports.BoletaIssuer = BoletaIssuer;
class NotaVentaIssuer {
    receiptType = 'NOTA_VENTA';
    getDocumentTitle() {
        return 'NOTA DE VENTA';
    }
    validateCustomerDocument() {
    }
}
exports.NotaVentaIssuer = NotaVentaIssuer;
let ReceiptIssuerFactory = class ReceiptIssuerFactory {
    creators = {
        FACTURA: () => new FacturaIssuer(),
        BOLETA: () => new BoletaIssuer(),
        NOTA_VENTA: () => new NotaVentaIssuer(),
    };
    create(receiptType) {
        const key = receiptType.trim().toUpperCase();
        const factoryFn = this.creators[key];
        if (!factoryFn) {
            throw new domain_exception_1.BusinessRuleViolationException(`Tipo de comprobante no soportado: ${receiptType}`);
        }
        return factoryFn();
    }
};
exports.ReceiptIssuerFactory = ReceiptIssuerFactory;
exports.ReceiptIssuerFactory = ReceiptIssuerFactory = __decorate([
    (0, common_1.Injectable)()
], ReceiptIssuerFactory);
//# sourceMappingURL=receipt-issuer.factory.js.map