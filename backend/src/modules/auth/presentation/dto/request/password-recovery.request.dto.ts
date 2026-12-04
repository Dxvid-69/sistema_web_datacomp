import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Length, MinLength } from 'class-validator';

export class ForgotPasswordRequestDto {
  @ApiProperty({ example: 'cliente@example.com' })
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido.' })
  @IsNotEmpty()
  email!: string;
}

export class VerifyResetCodeRequestDto {
  @ApiProperty({ example: 'cliente@example.com' })
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido.' })
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ example: '482910' })
  @IsString()
  @Length(6, 12, { message: 'El código de verificación debe tener 6 dígitos.' })
  code!: string;
}

export class ResetPasswordRequestDto {
  @ApiProperty({ example: 'cliente@example.com' })
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido.' })
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ example: '482910' })
  @IsString()
  @Length(6, 12, { message: 'El código de verificación debe tener 6 dígitos.' })
  code!: string;

  @ApiProperty({ example: 'NuevaClave2026!' })
  @IsString()
  @MinLength(6, { message: 'La nueva contraseña debe tener al menos 6 caracteres.' })
  newPassword!: string;
}
