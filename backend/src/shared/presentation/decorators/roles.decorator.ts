import { SetMetadata } from '@nestjs/common';

export enum AdminRole {
  ADMIN = 'ADMIN',
  VENTAS = 'VENTAS',
  ALMACEN = 'ALMACEN',
}

export const ROLES_KEY = 'roles';
export const Roles = (...roles: (AdminRole | string)[]) => SetMetadata(ROLES_KEY, roles);
