import { Injectable } from '@nestjs/common';
import { BusinessRuleViolationException } from '../../../../shared/domain/exceptions/domain.exception';

/**
 * Patrón GoF: Factory Method.
 * Define las reglas tributarias específicas por tipo de comprobante SUNAT
 * (Factura, Boleta, Nota de Venta) sin condicionales dispersos en BillingService.
 */
export interface ReceiptIssuer {
  readonly receiptType: string;
  getDocumentTitle(): string;
  validateCustomerDocument(docType: string, docNumber: string, taxAddress?: string | null): void;
}

export class FacturaIssuer implements ReceiptIssuer {
  readonly receiptType = 'FACTURA';

  getDocumentTitle(): string {
    return 'FACTURA ELECTRÓNICA';
  }

  validateCustomerDocument(docType: string, docNumber: string, taxAddress?: string | null): void {
    if (docType !== 'RUC' || !/^(10|20)\d{9}$/.test(docNumber)) {
      throw new BusinessRuleViolationException(
        'La Factura Electrónica requiere un RUC válido de 11 dígitos.',
      );
    }
    if (!taxAddress?.trim()) {
      throw new BusinessRuleViolationException(
        'La Factura Electrónica requiere dirección fiscal del receptor.',
      );
    }
  }
}

export class BoletaIssuer implements ReceiptIssuer {
  readonly receiptType = 'BOLETA';

  getDocumentTitle(): string {
    return 'BOLETA DE VENTA ELECTRÓNICA';
  }

  validateCustomerDocument(docType: string, docNumber: string): void {
    if (docType === 'DNI' && !/^\d{8}$/.test(docNumber)) {
      throw new BusinessRuleViolationException('La Boleta con DNI requiere 8 dígitos.');
    }
  }
}

export class NotaVentaIssuer implements ReceiptIssuer {
  readonly receiptType = 'NOTA_VENTA';

  getDocumentTitle(): string {
    return 'NOTA DE VENTA';
  }

  validateCustomerDocument(): void {
    // No requiere validación tributaria estricta
  }
}

@Injectable()
export class ReceiptIssuerFactory {
  private readonly creators: Record<string, () => ReceiptIssuer> = {
    FACTURA: () => new FacturaIssuer(),
    BOLETA: () => new BoletaIssuer(),
    NOTA_VENTA: () => new NotaVentaIssuer(),
  };

  create(receiptType: string): ReceiptIssuer {
    const key = receiptType.trim().toUpperCase();
    const factoryFn = this.creators[key];
    if (!factoryFn) {
      throw new BusinessRuleViolationException(`Tipo de comprobante no soportado: ${receiptType}`);
    }
    return factoryFn();
  }
}
