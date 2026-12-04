import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuditService } from '../../application/services/audit.service';
import { AuditResponseDto, ListAuditQueryDto } from '../dto/audit.dto';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../../shared/presentation/decorators/roles.decorator';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';

@ApiTags('Audit Logs (Admin)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AdminRole.ADMIN)
@Controller('admin/audits')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @ApiOperation({ summary: 'List platform audit logs with entity and action filters' })
  async listAudits(
    @Query() query: ListAuditQueryDto,
  ): Promise<PaginatedResponseDto<AuditResponseDto>> {
    return this.auditService.list(query);
  }
}
