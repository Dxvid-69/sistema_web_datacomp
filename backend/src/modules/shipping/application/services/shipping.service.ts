import { Injectable, Logger } from '@nestjs/common';
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
import {
  BusinessRuleViolationException,
  EntityNotFoundException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { DeliveryMethod } from '../../../orders/domain/enums/order-status.enum';
import { ShippingStatus } from '../../domain/enums/shipping-status.enum';
import { ShippingTransitionPolicy } from '../../domain/policies/shipping-transition.policy';
import { ShippingStateMachine } from '../../domain/states/shipping-state-machine';
import {
  ConfirmDeliveryRequestDto,
  HandoverShalomRequestDto,
  ShippingDetailResponseDto,
} from '../../presentation/dto/shipping.dto';

@Injectable()
export class ShippingService {
  private readonly logger = new Logger(ShippingService.name);
  private readonly encryptionKey: Buffer;

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventBus: DomainEventBus,
  ) {
    const rawKey = process.env.DATA_ENCRYPTION_KEY || 'datacomp_default_secret_key_32b!';
    // Ensure key is exactly 32 bytes for AES-256
    this.encryptionKey = Buffer.alloc(32);
    Buffer.from(rawKey).copy(this.encryptionKey);
  }

  async getShipping(orderId: bigint): Promise<ShippingDetailResponseDto> {
    const shipping = await this.prisma.shipping.findUnique({
      where: { orderId },
    });

    if (!shipping) {
      throw new EntityNotFoundException('Shipping', orderId.toString());
    }

    return {
      orderId: shipping.orderId.toString(),
      deliveryMethod: shipping.deliveryMethod,
      status: shipping.status,
      destinationName: shipping.destinationName,
      destinationDepartment: shipping.destinationDepartment,
      destinationProvince: shipping.destinationProvince ?? undefined,
      destinationDistrict: shipping.destinationDistrict ?? undefined,
      destinationAddress: shipping.destinationAddress,
      destinationPhone: shipping.destinationPhone ?? undefined,
      destinationSchedule: shipping.destinationSchedule ?? undefined,
      shalomOrderNumber: shipping.shalomOrderNumber ?? undefined,
      shalomCode: shipping.shalomCode ?? undefined,
      agencyOriginName: shipping.agencyOriginName ?? undefined,
      agencyHandoverAt: shipping.agencyHandoverAt ?? undefined,
      customerDeliveredAt: shipping.customerDeliveredAt ?? undefined,
      deliveryNote: shipping.deliveryNote ?? undefined,
      deliveryProofUrl: shipping.deliveryProofUrl ?? undefined,
    };
  }

  async startPreparation(orderId: bigint, userId: bigint): Promise<ShippingDetailResponseDto> {
    const shipping = await this.prisma.shipping.findUnique({
      where: { orderId },
      include: { order: true },
    });

    if (!shipping) throw new EntityNotFoundException('Shipping', orderId.toString());

    if (shipping.order.status !== 'CONFIRMADO') {
      throw new BusinessRuleViolationException(
        `Cannot prepare order ${shipping.order.number} because status is ${shipping.order.status} (must be CONFIRMADO)`,
      );
    }

    const canAdvance = ShippingTransitionPolicy.canAdvance(
      shipping.status as ShippingStatus,
      ShippingStatus.PREPARING,
      shipping.deliveryMethod as DeliveryMethod,
    );

    if (!canAdvance) {
      throw new BusinessRuleViolationException(
        `Invalid transition from ${shipping.status} to PREPARANDO`,
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.shipping.update({
        where: { orderId },
        data: { status: ShippingStatus.PREPARING },
      });

      await tx.orderEvent.create({
        data: {
          orderId,
          userId,
          origin: 'ADMIN',
          eventType: 'ENVIO',
          stateBefore: shipping.status,
          stateNew: ShippingStatus.PREPARING,
          description: 'El personal de almacén comenzó a preparar el paquete',
        },
      });
    });

    this.eventBus.publish('shipping.status_changed', {
      orderId: orderId.toString(),
      previousStatus: shipping.status,
      newStatus: ShippingStatus.PREPARING,
      deliveryMethod: shipping.deliveryMethod,
      userId: userId.toString(),
    });

    return this.getShipping(orderId);
  }

  async markReadyForDispatch(orderId: bigint, userId: bigint): Promise<ShippingDetailResponseDto> {
    const shipping = await this.prisma.shipping.findUnique({
      where: { orderId },
      include: { order: true },
    });

    if (!shipping) throw new EntityNotFoundException('Shipping', orderId.toString());

    const canAdvance = ShippingTransitionPolicy.canAdvance(
      shipping.status as ShippingStatus,
      ShippingStatus.READY,
      shipping.deliveryMethod as DeliveryMethod,
    );

    if (!canAdvance) {
      throw new BusinessRuleViolationException(
        `Invalid transition from ${shipping.status} to LISTO_DESPACHO`,
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.shipping.update({
        where: { orderId },
        data: { status: ShippingStatus.READY },
      });

      await tx.orderEvent.create({
        data: {
          orderId,
          userId,
          origin: 'ADMIN',
          eventType: 'ENVIO',
          stateBefore: shipping.status,
          stateNew: ShippingStatus.READY,
          description:
            shipping.deliveryMethod === DeliveryMethod.RETIRO
              ? 'Paquete empacado y listo para retiro en sede'
              : 'Paquete empacado y listo para traslado a Shalom',
        },
      });
    });

    this.eventBus.publish('shipping.status_changed', {
      orderId: orderId.toString(),
      previousStatus: shipping.status,
      newStatus: ShippingStatus.READY,
      deliveryMethod: shipping.deliveryMethod,
      userId: userId.toString(),
    });

    return this.getShipping(orderId);
  }

  async handoverToShalom(
    orderId: bigint,
    dto: HandoverShalomRequestDto,
    userId: bigint,
  ): Promise<ShippingDetailResponseDto> {
    const shipping = await this.prisma.shipping.findUnique({
      where: { orderId },
      include: { order: true },
    });

    if (!shipping) throw new EntityNotFoundException('Shipping', orderId.toString());

    if (shipping.deliveryMethod !== DeliveryMethod.ENVIO) {
      throw new BusinessRuleViolationException(
        'Handover to Shalom is strictly allowed only for ENVIO delivery method',
      );
    }

    ShippingStateMachine.assertCanAdvance(
      shipping.status as ShippingStatus,
      ShippingStatus.HANDED_TO_SHALOM,
      shipping.deliveryMethod as DeliveryMethod,
      {
        shalomOrderNumber: dto.shalomOrderNumber,
        shalomCode: dto.shalomCode,
      },
    );

    const encryptedKey = dto.shalomKey ? this.encrypt(dto.shalomKey) : null;

    await this.prisma.$transaction(async (tx) => {
      await tx.shipping.update({
        where: { orderId },
        data: {
          status: ShippingStatus.HANDED_TO_SHALOM,
          shalomOrderNumber: dto.shalomOrderNumber,
          shalomCode: dto.shalomCode,
          shalomEncryptedKey: encryptedKey,
          agencyOriginName: dto.agencyOriginName,
          agencyHandoverAt: new Date(),
          agencyHandoverBy: userId,
        },
      });

      await tx.orderEvent.create({
        data: {
          orderId,
          userId,
          origin: 'ADMIN',
          eventType: 'ENVIO',
          stateBefore: shipping.status,
          stateNew: ShippingStatus.HANDED_TO_SHALOM,
          description: `Paquete entregado a agencia Shalom. Guía/Orden: ${dto.shalomOrderNumber}, Código: ${dto.shalomCode}`,
        },
      });
    });

    this.eventBus.publish('shipping.status_changed', {
      orderId: orderId.toString(),
      previousStatus: shipping.status,
      newStatus: ShippingStatus.HANDED_TO_SHALOM,
      deliveryMethod: shipping.deliveryMethod,
      userId: userId.toString(),
    });

    return this.getShipping(orderId);
  }

  async confirmDelivery(
    orderId: bigint,
    dto: ConfirmDeliveryRequestDto,
    userId: bigint,
  ): Promise<ShippingDetailResponseDto> {
    const shipping = await this.prisma.shipping.findUnique({
      where: { orderId },
      include: { order: true },
    });

    if (!shipping) throw new EntityNotFoundException('Shipping', orderId.toString());

    const canAdvance = ShippingTransitionPolicy.canAdvance(
      shipping.status as ShippingStatus,
      ShippingStatus.DELIVERED,
      shipping.deliveryMethod as DeliveryMethod,
    );

    if (!canAdvance) {
      throw new BusinessRuleViolationException(
        `Invalid transition from ${shipping.status} to ENTREGADO_CLIENTE for method ${shipping.deliveryMethod}`,
      );
    }

    await this.prisma.$transaction(async (tx) => {
      // 1. Update shipping to DELIVERED
      await tx.shipping.update({
        where: { orderId },
        data: {
          status: ShippingStatus.DELIVERED,
          customerDeliveredAt: new Date(),
          customerConfirmedBy: userId,
          deliveryNote: dto.deliveryNote,
          deliveryProofUrl: dto.deliveryProofUrl,
        },
      });

      // 2. Mark Order as COMPLETADO
      await tx.order.update({
        where: { id: orderId },
        data: { status: 'COMPLETADO' },
      });

      // 3. Register Event
      await tx.orderEvent.create({
        data: {
          orderId,
          userId,
          origin: 'ADMIN',
          eventType: 'ENVIO',
          stateBefore: shipping.status,
          stateNew: ShippingStatus.DELIVERED,
          description: `Entrega al cliente confirmada. Orden ${shipping.order.number} completada.`,
        },
      });
    });

    this.eventBus.publish('shipping.status_changed', {
      orderId: orderId.toString(),
      previousStatus: shipping.status,
      newStatus: ShippingStatus.DELIVERED,
      deliveryMethod: shipping.deliveryMethod,
      userId: userId.toString(),
    });

    return this.getShipping(orderId);
  }

  async listShippings() {
    const rows = await this.prisma.shipping.findMany({
      include: {
        order: {
          select: {
            id: true,
            number: true,
            status: true,
            total: true,
            customer: { select: { name: true } },
            consignee: true,
          },
        },
        pickupLocation: true,
        shalomAgency: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });

    return rows.map((s) => ({
      orderId: s.orderId.toString(),
      orderNumber: s.order?.number,
      customerName: s.order?.consignee?.fullName || s.order?.customer?.name || 'Cliente',
      deliveryMethod: s.deliveryMethod,
      pickupLocationId: s.pickupLocationId?.toString() ?? null,
      shalomAgencyId: s.shalomAgencyId?.toString() ?? null,
      destinationName: s.destinationName,
      destinationDepartment: s.destinationDepartment,
      destinationProvince: s.destinationProvince,
      destinationDistrict: s.destinationDistrict,
      destinationAddress: s.destinationAddress,
      destinationPhone: s.destinationPhone,
      destinationSchedule: s.destinationSchedule,
      costPayableAtDestination: s.costPayableAtDestination?.toString() ?? null,
      status: s.status,
      shalomOrderNumber: s.shalomOrderNumber,
      shalomCode: s.shalomCode,
      agencyOriginName: s.agencyOriginName,
      agencyHandoverAt: s.agencyHandoverAt?.toISOString() ?? null,
      customerDeliveredAt: s.customerDeliveredAt?.toISOString() ?? null,
      deliveryNote: s.deliveryNote,
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
    }));
  }

  private encrypt(text: string): string {
    const iv = randomBytes(16);
    const cipher = createCipheriv('aes-256-cbc', this.encryptionKey, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return `${iv.toString('hex')}:${encrypted}`;
  }

  decrypt(encryptedText: string): string {
    const [ivHex, dataHex] = encryptedText.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = createDecipheriv('aes-256-cbc', this.encryptionKey, iv);
    let decrypted = decipher.update(dataHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }
}
