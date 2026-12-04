import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
import { AuditResponseDto, ListAuditQueryDto } from '../../presentation/dto/audit.dto';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(
    entity: string,
    entityId: bigint,
    action: string,
    before?: any,
    after?: any,
    userId?: bigint,
  ): Promise<void> {
    await this.prisma.audit.create({
      data: {
        entity,
        entityId,
        action,
        before: before ?? undefined,
        after: after ?? undefined,
        userId: userId ?? undefined,
      },
    });
  }

  async list(query: ListAuditQueryDto): Promise<PaginatedResponseDto<AuditResponseDto>> {
    const where: any = {};
    if (query.entity) where.entity = query.entity;
    if (query.action) where.action = query.action;

    const [total, items] = await Promise.all([
      this.prisma.audit.count({ where }),
      this.prisma.audit.findMany({
        where,
        skip: query.skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
        include: { user: true },
      }),
    ]);

    const mapped = items.map((a) => ({
      id: a.id.toString(),
      userId: a.userId ? a.userId.toString() : undefined,
      userName: a.user ? a.user.name : undefined,
      entity: a.entity,
      entityId: a.entityId.toString(),
      action: a.action,
      before: a.before,
      after: a.after,
      createdAt: a.createdAt,
    }));

    return new PaginatedResponseDto(mapped, total, query.page, query.limit);
  }
}
