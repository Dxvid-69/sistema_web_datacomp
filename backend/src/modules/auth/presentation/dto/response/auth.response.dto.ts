import { ApiProperty } from '@nestjs/swagger';

export class UserSummaryDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: 'Juan Pérez' })
  name!: string;

  @ApiProperty({ example: 'juan.perez@example.com' })
  email!: string;

  @ApiProperty({ example: 'CUSTOMER', enum: ['USER', 'CUSTOMER'] })
  actorType!: string;

  @ApiProperty({ example: ['ADMIN'], required: false })
  roles?: string[];
}

export class AuthResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsIn...' })
  accessToken!: string;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsIn...' })
  refreshToken!: string;

  @ApiProperty({ example: '15m' })
  expiresIn!: string;

  @ApiProperty({ type: UserSummaryDto })
  user!: UserSummaryDto;
}
