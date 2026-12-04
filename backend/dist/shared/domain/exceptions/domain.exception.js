"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessRuleViolationException = exports.ValidationException = exports.ForbiddenException = exports.UnauthorizedException = exports.InvalidCredentialsException = exports.InsufficientStockException = exports.ConflictException = exports.EntityNotFoundException = exports.DomainException = void 0;
class DomainException extends Error {
    details;
    constructor(message, details) {
        super(message);
        this.details = details;
        this.name = this.constructor.name;
        Object.setPrototypeOf(this, new.target.prototype);
    }
}
exports.DomainException = DomainException;
class EntityNotFoundException extends DomainException {
    code = 'ENTITY_NOT_FOUND';
    httpStatus = 404;
    constructor(entityName, id) {
        super(`${entityName} con identificador ${id.toString()} no fue encontrado.`);
    }
}
exports.EntityNotFoundException = EntityNotFoundException;
class ConflictException extends DomainException {
    code = 'CONFLICT';
    httpStatus = 409;
    constructor(message, details) {
        super(message, details);
    }
}
exports.ConflictException = ConflictException;
class InsufficientStockException extends DomainException {
    code = 'INSUFFICIENT_STOCK';
    httpStatus = 409;
    constructor(productId, requested, available) {
        super(`Stock insuficiente para el producto ${productId.toString()}.${requested && available !== undefined ? ` Solicitado: ${requested}, Disponible: ${available}` : ''}`, { productId: productId.toString(), requested, available });
    }
}
exports.InsufficientStockException = InsufficientStockException;
class InvalidCredentialsException extends DomainException {
    code = 'INVALID_CREDENTIALS';
    httpStatus = 401;
    constructor(message = 'Credenciales de acceso inválidas.') {
        super(message);
    }
}
exports.InvalidCredentialsException = InvalidCredentialsException;
class UnauthorizedException extends DomainException {
    code = 'UNAUTHORIZED';
    httpStatus = 401;
    constructor(message = 'No autorizado para acceder a este recurso.') {
        super(message);
    }
}
exports.UnauthorizedException = UnauthorizedException;
class ForbiddenException extends DomainException {
    code = 'FORBIDDEN';
    httpStatus = 403;
    constructor(message = 'Permisos insuficientes para realizar esta acción.') {
        super(message);
    }
}
exports.ForbiddenException = ForbiddenException;
class ValidationException extends DomainException {
    code = 'VALIDATION_ERROR';
    httpStatus = 422;
    constructor(message, details) {
        super(message, details);
    }
}
exports.ValidationException = ValidationException;
class BusinessRuleViolationException extends DomainException {
    code = 'BUSINESS_RULE_VIOLATION';
    httpStatus = 409;
    constructor(message, details) {
        super(message, details);
    }
}
exports.BusinessRuleViolationException = BusinessRuleViolationException;
//# sourceMappingURL=domain.exception.js.map