import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { DomainException } from '../../domain/exceptions/domain.exception';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const traceId = (request.headers['x-request-id'] as string) || `req-${Math.random().toString(36).substring(2, 9)}`;

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_SERVER_ERROR';
    let title = 'Error interno del servidor';
    let detail = 'Ocurrió un error inesperado al procesar la solicitud.';
    let details: Record<string, unknown> | undefined;

    if (exception instanceof DomainException) {
      const domainEx = exception as DomainException;
      status = domainEx.httpStatus;
      code = domainEx.code;
      title = domainEx.name;
      detail = domainEx.message;
      details = domainEx.details;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        detail = res;
      } else if (typeof res === 'object' && res !== null) {
        const obj = res as Record<string, any>;
        detail = Array.isArray(obj.message) ? obj.message.join('; ') : obj.message || exception.message;
        code = obj.error || 'HTTP_EXCEPTION';
      }
      title = exception.name;
    } else if (exception instanceof Error) {
      // Prisma error mapping (PrismaClientKnownRequestError exposes .code, not always inside .message)
      const msg = exception.message || '';
      const prismaCode = typeof (exception as any)?.code === 'string' ? (exception as any).code : '';
      if (prismaCode === 'P2002' || msg.includes('P2002')) {
        status = HttpStatus.CONFLICT;
        code = 'DUPLICATE_RESOURCE';
        title = 'Recurso duplicado';
        detail = 'Ya existe un registro con los datos proporcionados.';
      } else if (prismaCode === 'P2003' || msg.includes('P2003')) {
        status = HttpStatus.CONFLICT;
        code = 'FOREIGN_KEY_VIOLATION';
        title = 'Violación de clave foránea';
        detail = 'La operación hace referencia a un registro relacionado inexistente o protegido.';
      } else if (prismaCode === 'P2025' || msg.includes('P2025')) {
        status = HttpStatus.NOT_FOUND;
        code = 'RESOURCE_NOT_FOUND';
        title = 'Recurso no encontrado';
        detail = 'El registro solicitado no existe en el sistema.';
      } else if (prismaCode === 'P2034' || msg.includes('P2034') || msg.includes('deadlock')) {
        status = HttpStatus.CONFLICT;
        code = 'CONCURRENCY_CONFLICT';
        title = 'Conflicto de concurrencia';
        detail = 'Se detectó un conflicto transaccional simultáneo. Por favor reintente la operación.';
      } else if (prismaCode === 'P2000' || prismaCode === 'P2023' || exception instanceof SyntaxError && msg.includes('BigInt')) {
        status = HttpStatus.BAD_REQUEST;
        code = 'INVALID_INPUT';
        title = 'Dato inválido';
        detail = 'Uno o más parámetros enviados tienen un formato no válido.';
      } else if (msg.includes('Stock insuficiente')) {
        status = HttpStatus.CONFLICT;
        code = 'INSUFFICIENT_STOCK';
        title = 'Stock insuficiente';
        detail = 'No existe stock disponible suficiente para completar la reserva.';
      } else if (msg.includes('Totales de pedido inconsistentes')) {
        status = HttpStatus.CONFLICT;
        code = 'ORDER_TOTALS_INCONSISTENT';
        title = 'Totales inconsistentes';
        detail = 'Los totales del pedido no coinciden con el desglose de productos.';
      } else if (msg.includes('Pago no conciliado')) {
        status = HttpStatus.CONFLICT;
        code = 'PAYMENT_NOT_RECONCILED';
        title = 'Pago no conciliado';
        detail = 'El pedido no cuenta con pagos confirmados que cubran el importe total.';
      } else if (msg.includes('Reservas no vigentes')) {
        status = HttpStatus.CONFLICT;
        code = 'RESERVATIONS_EXPIRED';
        title = 'Reservas no vigentes';
        detail = 'Las reservas de inventario asociadas al pedido han vencido.';
      } else {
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
}
