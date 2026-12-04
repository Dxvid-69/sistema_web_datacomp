import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class GoogleLoginRequestDto {
  @ApiPropertyOptional({
    description: 'ID Token JWT (credential) emitido por Google Identity Services',
    example: 'eyJhbGciOiJSUzI1NiIsImtpZCI6Ij...',
  })
  @IsOptional()
  @IsString()
  credential?: string;

  @ApiPropertyOptional({
    description: 'Access Token OAuth 2.0 emitido por Google Identity Services (popup)',
    example: 'ya29.a0AfH6SM...',
  })
  @IsOptional()
  @IsString()
  accessToken?: string;
}
