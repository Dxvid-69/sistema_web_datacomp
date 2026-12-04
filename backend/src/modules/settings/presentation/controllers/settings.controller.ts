import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SettingsService } from '../../application/services/settings.service';
import { StoreSettingResponseDto, UpdateStoreSettingRequestDto } from '../dto/settings.dto';
import { Public } from '../../../../shared/presentation/decorators/public.decorator';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../../shared/presentation/decorators/roles.decorator';

@ApiTags('Settings')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Consultar configuración pública de la tienda' })
  async getSettings(): Promise<StoreSettingResponseDto> {
    return this.settingsService.getSettings();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AdminRole.ADMIN)
  @Patch('admin')
  @ApiOperation({ summary: 'Actualizar configuración de la tienda (Administrador)' })
  async updateSettings(@Body() dto: UpdateStoreSettingRequestDto): Promise<StoreSettingResponseDto> {
    return this.settingsService.updateSettings(dto);
  }
}
