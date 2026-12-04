export abstract class DomainException extends Error {
  abstract readonly code: string;
  abstract readonly httpStatus: number;

  constructor(message: string, public readonly details?: Record<string, unknown>) {
    super(message);
    this.name = this.constructor.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class EntityNotFoundException extends DomainException {
  readonly code = 'ENTITY_NOT_FOUND';
  readonly httpStatus = 404;

  constructor(entityName: string, id: string | bigint | number) {
    super(`${entityName} con identificador ${id.toString()} no fue encontrado.`);
  }
}

export class ConflictException extends DomainException {
  readonly code = 'CONFLICT';
  readonly httpStatus = 409;

  constructor(message: string, details?: Record<string, unknown>) {
    super(message, details);
  }
}

export class InsufficientStockException extends DomainException {
  readonly code = 'INSUFFICIENT_STOCK';
  readonly httpStatus = 409;

  constructor(productId: bigint | string, requested?: number, available?: number) {
    super(
      `Stock insuficiente para el producto ${productId.toString()}.${requested && available !== undefined ? ` Solicitado: ${requested}, Disponible: ${available}` : ''}`,
      { productId: productId.toString(), requested, available },
    );
  }
}

export class InvalidCredentialsException extends DomainException {
  readonly code = 'INVALID_CREDENTIALS';
  readonly httpStatus = 401;

  constructor(message: string = 'Credenciales de acceso inválidas.') {
    super(message);
  }
}

export class UnauthorizedException extends DomainException {
  readonly code = 'UNAUTHORIZED';
  readonly httpStatus = 401;

  constructor(message: string = 'No autorizado para acceder a este recurso.') {
    super(message);
  }
}

export class ForbiddenException extends DomainException {
  readonly code = 'FORBIDDEN';
  readonly httpStatus = 403;

  constructor(message: string = 'Permisos insuficientes para realizar esta acción.') {
    super(message);
  }
}

export class ValidationException extends DomainException {
  readonly code = 'VALIDATION_ERROR';
  readonly httpStatus = 422;

  constructor(message: string, details?: Record<string, unknown>) {
    super(message, details);
  }
}

export class BusinessRuleViolationException extends DomainException {
  readonly code = 'BUSINESS_RULE_VIOLATION';
  readonly httpStatus = 409;

  constructor(message: string, details?: Record<string, unknown>) {
    super(message, details);
  }
}
