import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { StoreSettingResponseDto, UpdateStoreSettingRequestDto } from '../../presentation/dto/settings.dto';

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSettings(): Promise<StoreSettingResponseDto> {
    const setting = await this.prisma.storeSetting.findUnique({
      where: { id: 1 },
    });
    if (!setting) {
      throw new NotFoundException('Configuración de la tienda no inicializada.');
    }
    return this.toResponse(setting);
  }

  async updateSettings(dto: UpdateStoreSettingRequestDto): Promise<StoreSettingResponseDto> {
    const setting = await this.prisma.storeSetting.update({
      where: { id: 1 },
      data: {
        name: dto.name?.trim(),
        businessName: dto.businessName?.trim(),
        ruc: dto.ruc?.trim(),
        contactEmail: dto.contactEmail?.trim(),
        phone: dto.phone?.trim(),
        address: dto.address?.trim(),
        taxPercentage: dto.taxPercentage !== undefined ? new Prisma.Decimal(dto.taxPercentage) : undefined,
        logoUrl: dto.logoUrl?.trim(),
        status: dto.status,
      },
    });
    return this.toResponse(setting);
  }

  private toResponse(s: any): StoreSettingResponseDto {
    return {
      id: s.id,
      name: s.name,
      slug: s.slug,
      businessName: s.businessName,
      ruc: s.ruc,
      contactEmail: s.contactEmail,
      phone: s.phone,
      address: s.address,
      currency: s.currency,
      timezone: s.timezone,
      taxPercentage: s.taxPercentage.toString(),
      logoUrl: s.logoUrl,
      status: s.status,
    };
  }
}
