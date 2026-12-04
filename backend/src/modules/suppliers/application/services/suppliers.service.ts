import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { CreateSupplierRequestDto, SupplierResponseDto, UpdateSupplierRequestDto } from '../../presentation/dto/suppliers.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';

@Injectable()
export class SuppliersService {
  constructor(private readonly prisma: PrismaService) {}

  async createSupplier(dto: CreateSupplierRequestDto): Promise<SupplierResponseDto> {
    if (dto.ruc) {
      const existing = await this.prisma.supplier.findUnique({ where: { ruc: dto.ruc } });
      if (existing) throw new ConflictException(`El proveedor con RUC ${dto.ruc} ya existe.`);
    }

    const supplier = await this.prisma.supplier.create({
      data: {
        name: dto.name.trim(),
        ruc: dto.ruc?.trim(),
        phone: dto.phone?.trim(),
        email: dto.email?.trim().toLowerCase(),
        address: dto.address?.trim(),
        contact: dto.contact?.trim(),
        active: true,
      },
    });

    return this.toResponse(supplier);
  }

  async listSuppliers(pagination: PaginationQueryDto): Promise<PaginatedResponseDto<SupplierResponseDto>> {
    const [total, suppliers] = await Promise.all([
      this.prisma.supplier.count(),
      this.prisma.supplier.findMany({
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      }),
    ]);

    return {
      data: suppliers.map((s) => this.toResponse(s)),
      meta: {
        page: pagination.page,
        limit: pagination.limit,
        total,
        totalPages: Math.ceil(total / pagination.limit),
      },
    };
  }

  async getSupplierById(id: bigint): Promise<SupplierResponseDto> {
    const supplier = await this.prisma.supplier.findUnique({ where: { id } });
    if (!supplier) throw new NotFoundException(`Proveedor con ID ${id.toString()} no encontrado.`);
    return this.toResponse(supplier);
  }

  async updateSupplier(id: bigint, dto: UpdateSupplierRequestDto): Promise<SupplierResponseDto> {
    const supplier = await this.prisma.supplier.findUnique({ where: { id } });
    if (!supplier) throw new NotFoundException(`Proveedor con ID ${id.toString()} no encontrado.`);

    const updated = await this.prisma.supplier.update({
      where: { id },
      data: {
        name: dto.name?.trim(),
        phone: dto.phone?.trim(),
        email: dto.email?.trim().toLowerCase(),
        address: dto.address?.trim(),
        contact: dto.contact?.trim(),
        active: dto.active,
      },
    });

    return this.toResponse(updated);
  }

  private toResponse(s: any): SupplierResponseDto {
    return {
      id: s.id.toString(),
      name: s.name,
      ruc: s.ruc,
      phone: s.phone,
      email: s.email,
      address: s.address,
      contact: s.contact,
      active: s.active,
      createdAt: s.createdAt.toISOString(),
    };
  }
}
