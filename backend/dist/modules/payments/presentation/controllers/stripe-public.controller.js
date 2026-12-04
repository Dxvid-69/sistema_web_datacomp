"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripePublicController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const public_decorator_1 = require("../../../../shared/presentation/decorators/public.decorator");
const payments_service_1 = require("../../application/services/payments.service");
let StripePublicController = class StripePublicController {
    paymentsService;
    constructor(paymentsService) {
        this.paymentsService = paymentsService;
    }
    async getStripeStatus() {
        return this.paymentsService.checkStripeStatus();
    }
    async confirmStripeSession(body) {
        return this.paymentsService.confirmCheckoutSession(body.sessionId, body.orderId);
    }
};
exports.StripePublicController = StripePublicController;
__decorate([
    (0, common_1.Get)('status'),
    (0, swagger_1.ApiOperation)({ summary: 'Verifica conectividad y estado operativo de la pasarela Stripe' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], StripePublicController.prototype, "getStripeStatus", null);
__decorate([
    (0, common_1.Post)('confirm-session'),
    (0, swagger_1.ApiOperation)({ summary: 'Confirma y concilia un pago al retornar desde Stripe Checkout' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StripePublicController.prototype, "confirmStripeSession", null);
exports.StripePublicController = StripePublicController = __decorate([
    (0, swagger_1.ApiTags)('Payments (Stripe)'),
    (0, public_decorator_1.Public)(),
    (0, common_1.Controller)('payments/stripe'),
    __metadata("design:paramtypes", [payments_service_1.PaymentsService])
], StripePublicController);
//# sourceMappingURL=stripe-public.controller.js.map