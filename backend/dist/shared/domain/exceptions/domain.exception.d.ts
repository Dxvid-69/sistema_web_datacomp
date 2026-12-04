export declare abstract class DomainException extends Error {
    readonly details?: Record<string, unknown> | undefined;
    abstract readonly code: string;
    abstract readonly httpStatus: number;
    constructor(message: string, details?: Record<string, unknown> | undefined);
}
export declare class EntityNotFoundException extends DomainException {
    readonly code = "ENTITY_NOT_FOUND";
    readonly httpStatus = 404;
    constructor(entityName: string, id: string | bigint | number);
}
export declare class ConflictException extends DomainException {
    readonly code = "CONFLICT";
    readonly httpStatus = 409;
    constructor(message: string, details?: Record<string, unknown>);
}
export declare class InsufficientStockException extends DomainException {
    readonly code = "INSUFFICIENT_STOCK";
    readonly httpStatus = 409;
    constructor(productId: bigint | string, requested?: number, available?: number);
}
export declare class InvalidCredentialsException extends DomainException {
    readonly code = "INVALID_CREDENTIALS";
    readonly httpStatus = 401;
    constructor(message?: string);
}
export declare class UnauthorizedException extends DomainException {
    readonly code = "UNAUTHORIZED";
    readonly httpStatus = 401;
    constructor(message?: string);
}
export declare class ForbiddenException extends DomainException {
    readonly code = "FORBIDDEN";
    readonly httpStatus = 403;
    constructor(message?: string);
}
export declare class ValidationException extends DomainException {
    readonly code = "VALIDATION_ERROR";
    readonly httpStatus = 422;
    constructor(message: string, details?: Record<string, unknown>);
}
export declare class BusinessRuleViolationException extends DomainException {
    readonly code = "BUSINESS_RULE_VIOLATION";
    readonly httpStatus = 409;
    constructor(message: string, details?: Record<string, unknown>);
}
