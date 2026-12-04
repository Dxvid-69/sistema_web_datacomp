import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { CustomerProfileResponseDto, FavoriteProductDto, UpdateCustomerProfileRequestDto } from '../../presentation/dto/customers.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
import { DocumentNumber } from '../../../../shared/domain/value-objects/document-number.vo';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(customerId: bigint): Promise<CustomerProfileResponseDto> {
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
    });
    if (!customer) {
      throw new NotFoundException(`Cliente no encontrado.`);
    }
    return this.toResponse(customer);
  }

  async updateProfile(customerId: bigint, dto: UpdateCustomerProfileRequestDto): Promise<CustomerProfileResponseDto> {
    const customer = await this.prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      throw new NotFoundException(`Cliente no encontrado.`);
    }

    const docType = dto.documentType ?? customer.documentType;
    const docNum = dto.documentNumber ?? customer.documentNumber;

    if (docType && docNum) {
      new DocumentNumber(docType, docNum);
    } else if (docType || docNum) {
      throw new BadRequestException('Debe proporcionar conjuntamente tipo y número de documento.');
    }

    const updated = await this.prisma.customer.update({
      where: { id: customerId },
      data: {
        name: dto.name?.trim(),
        phone: dto.phone?.trim(),
        documentType: docType,
        documentNumber: docNum,
      },
    });

    return this.toResponse(updated);
  }

  async listFavorites(customerId: bigint): Promise<FavoriteProductDto[]> {
    const favorites = await this.prisma.favorite.findMany({
      where: { customerId },
      include: { product: true },
      orderBy: { createdAt: 'desc' },
    });

    return favorites.map((f: any) => ({
      id: f.product.id.toString(),
      sku: f.product.sku,
      name: f.product.name,
      imagen_url: f.product.imageUrl ?? null,
      price: f.product.salePrice.toString(),
      discount: f.product.discount.toString(),
      addedAt: f.createdAt.toISOString(),
    }));
  }

  async addFavorite(customerId: bigint, productId: bigint): Promise<{ message: string }> {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new NotFoundException(`Producto no encontrado.`);
    }

    await this.prisma.favorite.upsert({
      where: {
        customerId_productId: { customerId, productId },
      },
      update: {},
      create: { customerId, productId },
    });

    return { message: 'Producto agregado a favoritos.' };
  }

  async removeFavorite(customerId: bigint, productId: bigint): Promise<{ message: string }> {
    await this.prisma.favorite.deleteMany({
      where: { customerId, productId },
    });
    return { message: 'Producto removido de favoritos.' };
  }

  async listCustomersAdmin(pagination: PaginationQueryDto): Promise<PaginatedResponseDto<CustomerProfileResponseDto>> {
    const [total, customers] = await Promise.all([
      this.prisma.customer.count(),
      this.prisma.customer.findMany({
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      }),
    ]);

    return {
      data: customers.map((c: any) => this.toResponse(c)),
      meta: {
        page: pagination.page,
        limit: pagination.limit,
        total,
        totalPages: Math.ceil(total / pagination.limit),
      },
    };
  }

  private toResponse(c: any): CustomerProfileResponseDto {
    return {
      id: c.id.toString(),
      name: c.name,
      email: c.email,
      phone: c.phone,
      documentType: c.documentType,
      documentNumber: c.documentNumber,
      registered: c.registered,
      active: c.active,
      createdAt: c.createdAt.toISOString(),
    };
  }
}
