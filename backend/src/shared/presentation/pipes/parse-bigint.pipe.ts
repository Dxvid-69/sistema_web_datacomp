import { ArgumentMetadata, BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class ParseBigIntPipe implements PipeTransform<string, bigint> {
  transform(value: string, metadata: ArgumentMetadata): bigint {
    if (value === undefined || value === null) {
      throw new BadRequestException(`El parámetro ${metadata.data || 'id'} es requerido.`);
    }

    const trimmed = String(value).trim();
    if (!/^[1-9]\d*$/.test(trimmed)) {
      throw new BadRequestException(
        `El parámetro ${metadata.data || 'id'} debe ser un entero positivo válido (BigInt).`,
      );
    }

    try {
      const parsed = BigInt(trimmed);
      // Validar rango máximo PostgreSQL BIGINT (signed 64-bit: 9,223,372,036,854,775,807)
      const maxBigInt = 9223372036854775807n;
      if (parsed > maxBigInt) {
        throw new BadRequestException(`El parámetro excede el límite máximo permitido para BigInt.`);
      }
      return parsed;
    } catch {
      throw new BadRequestException(
        `El parámetro ${metadata.data || 'id'} no pudo ser convertido a BigInt.`,
      );
    }
  }
}
