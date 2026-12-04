import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
export declare class AuditResponseDto {
    id: string;
    userId?: string;
    userName?: string;
    entity: string;
    entityId: string;
    action: string;
    before?: any;
    after?: any;
    createdAt: Date;
}
export declare class ListAuditQueryDto extends PaginationQueryDto {
    entity?: string;
    action?: string;
}
