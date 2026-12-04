import { Global, Module } from '@nestjs/common';
import { AuditService } from './application/services/audit.service';
import { AuditedCommandBus } from './application/commands/audited-command-bus';
import { DomainAuditListener } from './application/listeners/domain-audit.listener';
import { AuditController } from './presentation/controllers/audit.controller';

@Global()
@Module({
  controllers: [AuditController],
  providers: [AuditService, AuditedCommandBus, DomainAuditListener],
  exports: [AuditService, AuditedCommandBus],
})
export class AuditModule {}
