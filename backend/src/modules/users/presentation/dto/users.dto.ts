import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsEmail, IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

export class CreateUserRequestDto {
  @ApiProperty({ example: 'Carlos Ramos' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio.' })
  name!: string;

  @ApiProperty({ example: 'carlos.ramos@datacomp.pe' })
  @IsEmail({}, { message: 'El correo electrónico debe ser válido.' })
  email!: string;

  @ApiProperty({ example: 'StaffPassword2026!' })
  @IsString()
  @Length(8, 64, { message: 'La contraseña debe tener entre 8 y 64 caracteres.' })
  password!: string;

  @ApiProperty({ example: '+51 987111222', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ example: ['VENTAS'], type: [String] })
  @IsArray()
  @ArrayNotEmpty({ message: 'Debe asignar al menos un rol al usuario.' })
  roleCodes!: string[];
}

export class UpdateUserRequestDto {
  @ApiProperty({ example: 'Carlos Ramos', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: '+51 987111222', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  active?: boolean;
}

export class AssignRoleRequestDto {
  @ApiProperty({ example: 'ALMACEN' })
  @IsString()
  @IsNotEmpty()
  roleCode!: string;
}

export class UserRoleDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: 'ADMIN' })
  code!: string;

  @ApiProperty({ example: 'Administrador del Sistema' })
  name!: string;
}

export class UserResponseDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: 'Carlos Ramos' })
  name!: string;

  @ApiProperty({ example: 'carlos.ramos@datacomp.pe' })
  email!: string;

  @ApiProperty({ example: '+51 987111222', nullable: true })
  phone!: string | null;

  @ApiProperty({ example: true })
  active!: boolean;

  @ApiProperty({ type: [UserRoleDto] })
  roles!: UserRoleDto[];

  @ApiProperty({ example: '2026-11-27T10:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-11-27T10:00:00.000Z' })
  updatedAt!: string;
}
