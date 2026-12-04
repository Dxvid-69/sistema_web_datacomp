import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Length, Matches } from 'class-validator';

export class RegisterCustomerRequestDto {
  @ApiProperty({ example: 'Juan Pérez' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio.' })
  name!: string;

  @ApiProperty({ example: 'juan.perez@example.com' })
  @IsEmail({}, { message: 'El correo electrónico debe ser válido.' })
  email!: string;

  @ApiProperty({ example: 'PasswordSeguro123!' })
  @IsString()
  @Length(8, 64, { message: 'La contraseña debe tener entre 8 y 64 caracteres.' })
  password!: string;

  @ApiProperty({ example: '+51 987654321', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ example: 'DNI', required: false, enum: ['DNI', 'RUC'] })
  @IsOptional()
  @IsString()
  documentType?: string;

  @ApiProperty({ example: '12345678', required: false })
  @IsOptional()
  @IsString()
  documentNumber?: string;
}
