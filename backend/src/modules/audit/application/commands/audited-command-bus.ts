import { Injectable } from '@nestjs/common';
import { AuditService } from '../services/audit.service';

/**
 * Patrón GoF: Command.
 * Encapsula una operación de negocio junto con su captura de estado previo
 * y posterior para ejecutarla y auditarla de manera uniforme.
 */
export interface AuditableCommand<TResult> {
  readonly entity: string;
  readonly action: string;
  readonly userId?: bigint;
  captureBefore?(): Promise<unknown>;
  execute(): Promise<TResult>;
  extractEntityId(result: TResult): bigint;
  extractAfter?(result: TResult): unknown;
}

@Injectable()
export class AuditedCommandBus {
  constructor(private readonly auditService: AuditService) {}

  async execute<TResult>(command: AuditableCommand<TResult>): Promise<TResult> {
    const before = command.captureBefore ? await command.captureBefore() : undefined;
    const result = await command.execute();
    const entityId = command.extractEntityId(result);
    const after = command.extractAfter ? command.extractAfter(result) : result;

    await this.auditService.log(
      command.entity,
      entityId,
      command.action,
      before,
      after,
      command.userId,
    );

    return result;
  }
}
