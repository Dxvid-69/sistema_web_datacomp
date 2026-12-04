import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { StoreSettingResponseDto, UpdateStoreSettingRequestDto } from '../../presentation/dto/settings.dto';
import { ConfigHistoryCaretaker } from '../../domain/memento/store-settings.memento';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';

@Injectable()
export class SettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly historyCaretaker: ConfigHistoryCaretaker,
    @Optional() private readonly eventBus?: DomainEventBus,
  ) {}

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
    const current = await this.prisma.storeSetting.findUnique({ where: { id: 1 } });
    if (current) {
      this.historyCaretaker.save({
        name: current.name,
        businessName: current.businessName,
        ruc: current.ruc,
        contactEmail: current.contactEmail,
        phone: current.phone,
        address: current.address,
        taxPercentage: current.taxPercentage.toString(),
        logoUrl: current.logoUrl,
        status: current.status,
      });
    }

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
    this.eventBus?.publish('settings.updated', { updatedAt: new Date().toISOString() });
    return this.toResponse(setting);
  }

  getSettingsHistory() {
    return this.historyCaretaker.listHistory();
  }

  async restoreLastSnapshot(): Promise<StoreSettingResponseDto> {
    const memento = this.historyCaretaker.popLatest();
    if (!memento) {
      throw new NotFoundException('No existe un snapshot previo de configuración para restaurar.');
    }
    const prev = memento.getState();
    const restored = await this.prisma.storeSetting.update({
      where: { id: 1 },
      data: {
        name: prev.name,
        businessName: prev.businessName,
        ruc: prev.ruc,
        contactEmail: prev.contactEmail,
        phone: prev.phone,
        address: prev.address,
        taxPercentage: new Prisma.Decimal(prev.taxPercentage),
        logoUrl: prev.logoUrl,
        status: prev.status,
      },
    });
    this.eventBus?.publish('settings.updated', { updatedAt: new Date().toISOString() });
    return this.toResponse(restored);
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
