import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
import { AuditResponseDto, ListAuditQueryDto } from '../../presentation/dto/audit.dto';
export declare class AuditService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    log(entity: string, entityId: bigint, action: string, before?: any, after?: any, userId?: bigint): Promise<void>;
    list(query: ListAuditQueryDto): Promise<PaginatedResponseDto<AuditResponseDto>>;
}
