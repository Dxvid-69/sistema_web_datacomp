import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { EntityNotFoundException } from '../../../../shared/domain/exceptions/domain.exception';
import {
  CreatePickupLocationDto,
  CreateShalomAgencyDto,
  PickupLocationDto,
  ShalomAgencyDto,
  UpdatePickupLocationDto,
  UpdateShalomAgencyDto,
} from '../../presentation/dto/destinations.dto';

@Injectable()
export class DestinationsService {
  constructor(private readonly prisma: PrismaService) {}

  // ================= PICKUP LOCATIONS =================
  async listPickupLocations(onlyActive = true): Promise<PickupLocationDto[]> {
    const locations = await this.prisma.pickupLocation.findMany({
      where: onlyActive ? { active: true } : undefined,
      orderBy: onlyActive ? { name: 'asc' } : [{ createdAt: 'desc' }, { id: 'desc' }],
    });
    return locations.map((l) => ({
      id: l.id.toString(),
      name: l.name,
      department: l.department,
      province: l.province,
      district: l.district,
      address: l.address,
      reference: l.reference ?? undefined,
      phone: l.phone ?? undefined,
      schedule: l.schedule ?? undefined,
      active: l.active,
      createdAt: l.createdAt?.toISOString?.() ?? undefined,
    } as any));
  }

  async createPickupLocation(dto: CreatePickupLocationDto): Promise<PickupLocationDto> {
    const created = await this.prisma.pickupLocation.create({
      data: {
        name: dto.name,
        department: dto.department,
        province: dto.province,
        district: dto.district,
        address: dto.address,
        reference: dto.reference,
        phone: dto.phone,
        schedule: dto.schedule,
        active: true,
      },
    });
    return {
      id: created.id.toString(),
      name: created.name,
      department: created.department,
      province: created.province,
      district: created.district,
      address: created.address,
      reference: created.reference ?? undefined,
      phone: created.phone ?? undefined,
      schedule: created.schedule ?? undefined,
      active: created.active,
    };
  }

  async updatePickupLocation(id: bigint, dto: UpdatePickupLocationDto): Promise<PickupLocationDto> {
    const exists = await this.prisma.pickupLocation.findUnique({ where: { id } });
    if (!exists) throw new EntityNotFoundException('PickupLocation', id.toString());

    const updated = await this.prisma.pickupLocation.update({
      where: { id },
      data: {
        name: dto.name,
        department: dto.department,
        province: dto.province,
        district: dto.district,
        address: dto.address,
        reference: dto.reference,
        phone: dto.phone,
        schedule: dto.schedule,
        active: dto.active,
      },
    });

    return {
      id: updated.id.toString(),
      name: updated.name,
      department: updated.department,
      province: updated.province,
      district: updated.district,
      address: updated.address,
      reference: updated.reference ?? undefined,
      phone: updated.phone ?? undefined,
      schedule: updated.schedule ?? undefined,
      active: updated.active,
    };
  }

  // ================= SHALOM AGENCIES =================
  async listShalomAgencies(onlyActive = true): Promise<ShalomAgencyDto[]> {
    const agencies = await this.prisma.shalomAgency.findMany({
      where: onlyActive ? { active: true } : undefined,
      orderBy: onlyActive ? [{ department: 'asc' }, { name: 'asc' }] : { id: 'desc' },
    });
    return agencies.map((a) => ({
      id: a.id.toString(),
      externalCode: a.externalCode ?? undefined,
      name: a.name,
      department: a.department,
      province: a.province ?? undefined,
      district: a.district ?? undefined,
      address: a.address,
      phone: a.phone ?? undefined,
      schedule: a.schedule ?? undefined,
      active: a.active,
    }));
  }

  async createShalomAgency(dto: CreateShalomAgencyDto): Promise<ShalomAgencyDto> {
    const created = await this.prisma.shalomAgency.create({
      data: {
        externalCode: dto.externalCode,
        name: dto.name,
        department: dto.department,
        province: dto.province,
        district: dto.district,
        address: dto.address,
        phone: dto.phone,
        schedule: dto.schedule,
        active: true,
      },
    });
    return {
      id: created.id.toString(),
      externalCode: created.externalCode ?? undefined,
      name: created.name,
      department: created.department,
      province: created.province ?? undefined,
      district: created.district ?? undefined,
      address: created.address,
      phone: created.phone ?? undefined,
      schedule: created.schedule ?? undefined,
      active: created.active,
    };
  }

  async updateShalomAgency(id: bigint, dto: UpdateShalomAgencyDto): Promise<ShalomAgencyDto> {
    const exists = await this.prisma.shalomAgency.findUnique({ where: { id } });
    if (!exists) throw new EntityNotFoundException('ShalomAgency', id.toString());

    const updated = await this.prisma.shalomAgency.update({
      where: { id },
      data: {
        externalCode: dto.externalCode,
        name: dto.name,
        department: dto.department,
        province: dto.province,
        district: dto.district,
        address: dto.address,
        phone: dto.phone,
        schedule: dto.schedule,
        active: dto.active,
      },
    });

    return {
      id: updated.id.toString(),
      externalCode: updated.externalCode ?? undefined,
      name: updated.name,
      department: updated.department,
      province: updated.province ?? undefined,
      district: updated.district ?? undefined,
      address: updated.address,
      phone: updated.phone ?? undefined,
      schedule: updated.schedule ?? undefined,
      active: updated.active,
    };
  }
}
