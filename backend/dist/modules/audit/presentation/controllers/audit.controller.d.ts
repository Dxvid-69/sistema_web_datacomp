import { AuditService } from '../../application/services/audit.service';
import { AuditResponseDto, ListAuditQueryDto } from '../dto/audit.dto';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
export declare class AuditController {
    private readonly auditService;
    constructor(auditService: AuditService);
    listAudits(query: ListAuditQueryDto): Promise<PaginatedResponseDto<AuditResponseDto>>;
}
