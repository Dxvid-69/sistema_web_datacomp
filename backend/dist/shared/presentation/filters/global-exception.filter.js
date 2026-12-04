"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var GlobalExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlobalExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
const domain_exception_1 = require("../../domain/exceptions/domain.exception");
let GlobalExceptionFilter = GlobalExceptionFilter_1 = class GlobalExceptionFilter {
    logger = new common_1.Logger(GlobalExceptionFilter_1.name);
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const traceId = request.headers['x-request-id'] || `req-${Math.random().toString(36).substring(2, 9)}`;
        let status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        let code = 'INTERNAL_SERVER_ERROR';
        let title = 'Error interno del servidor';
        let detail = 'Ocurrió un error inesperado al procesar la solicitud.';
        let details;
        if (exception instanceof domain_exception_1.DomainException) {
            const domainEx = exception;
            status = domainEx.httpStatus;
            code = domainEx.code;
            title = domainEx.name;
            detail = domainEx.message;
            details = domainEx.details;
        }
        else if (exception instanceof common_1.HttpException) {
            status = exception.getStatus();
            const res = exception.getResponse();
            if (typeof res === 'string') {
                detail = res;
            }
            else if (typeof res === 'object' && res !== null) {
                const obj = res;
                detail = Array.isArray(obj.message) ? obj.message.join('; ') : obj.message || exception.message;
                code = obj.error || 'HTTP_EXCEPTION';
            }
            title = exception.name;
        }
        else if (exception instanceof Error) {
            const msg = exception.message || '';
            const prismaCode = typeof exception?.code === 'string' ? exception.code : '';
            if (prismaCode === 'P2002' || msg.includes('P2002')) {
                status = common_1.HttpStatus.CONFLICT;
                code = 'DUPLICATE_RESOURCE';
                title = 'Recurso duplicado';
                detail = 'Ya existe un registro con los datos proporcionados.';
            }
            else if (prismaCode === 'P2003' || msg.includes('P2003')) {
                status = common_1.HttpStatus.CONFLICT;
                code = 'FOREIGN_KEY_VIOLATION';
                title = 'Violación de clave foránea';
                detail = 'La operación hace referencia a un registro relacionado inexistente o protegido.';
            }
            else if (prismaCode === 'P2025' || msg.includes('P2025')) {
                status = common_1.HttpStatus.NOT_FOUND;
                code = 'RESOURCE_NOT_FOUND';
                title = 'Recurso no encontrado';
                detail = 'El registro solicitado no existe en el sistema.';
            }
            else if (prismaCode === 'P2034' || msg.includes('P2034') || msg.includes('deadlock')) {
                status = common_1.HttpStatus.CONFLICT;
                code = 'CONCURRENCY_CONFLICT';
                title = 'Conflicto de concurrencia';
                detail = 'Se detectó un conflicto transaccional simultáneo. Por favor reintente la operación.';
            }
            else if (prismaCode === 'P2000' || prismaCode === 'P2023' || exception instanceof SyntaxError && msg.includes('BigInt')) {
                status = common_1.HttpStatus.BAD_REQUEST;
                code = 'INVALID_INPUT';
                title = 'Dato inválido';
                detail = 'Uno o más parámetros enviados tienen un formato no válido.';
            }
            else if (msg.includes('Stock insuficiente')) {
                status = common_1.HttpStatus.CONFLICT;
                code = 'INSUFFICIENT_STOCK';
                title = 'Stock insuficiente';
                detail = 'No existe stock disponible suficiente para completar la reserva.';
            }
            else if (msg.includes('Totales de pedido inconsistentes')) {
                status = common_1.HttpStatus.CONFLICT;
                code = 'ORDER_TOTALS_INCONSISTENT';
                title = 'Totales inconsistentes';
                detail = 'Los totales del pedido no coinciden con el desglose de productos.';
            }
            else if (msg.includes('Pago no conciliado')) {
                status = common_1.HttpStatus.CONFLICT;
                code = 'PAYMENT_NOT_RECONCILED';
                title = 'Pago no conciliado';
                detail = 'El pedido no cuenta con pagos confirmados que cubran el importe total.';
            }
            else if (msg.includes('Reservas no vigentes')) {
                status = common_1.HttpStatus.CONFLICT;
                code = 'RESERVATIONS_EXPIRED';
                title = 'Reservas no vigentes';
                detail = 'Las reservas de inventario asociadas al pedido han vencido.';
            }
            else {
                this.logger.error(`Unhandled error [${traceId}]: ${exception.message}`, exception.stack);
            }
        }
        const problemDetails = {
            type: `urn:datacomp:error:${code.toLowerCase().replace(/_/g, '-')}`,
            title,
            status,
            code,
            detail,
            instance: request.originalUrl || request.url,
            traceId,
            ...(details ? { details } : {}),
        };
        response
            .status(status)
            .contentType('application/problem+json')
            .json(problemDetails);
    }
};
exports.GlobalExceptionFilter = GlobalExceptionFilter;
exports.GlobalExceptionFilter = GlobalExceptionFilter = GlobalExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], GlobalExceptionFilter);
//# sourceMappingURL=global-exception.filter.js.map