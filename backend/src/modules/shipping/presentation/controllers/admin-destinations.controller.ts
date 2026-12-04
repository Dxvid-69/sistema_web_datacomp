import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { DestinationsService } from '../../application/services/destinations.service';
import {
  CreatePickupLocationDto,
  CreateShalomAgencyDto,
  PickupLocationDto,
  ShalomAgencyDto,
  UpdatePickupLocationDto,
  UpdateShalomAgencyDto,
} from '../dto/destinations.dto';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../../shared/presentation/decorators/roles.decorator';

@ApiTags('Destinations (Admin)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AdminRole.ADMIN)
@Controller('admin/destinations')
export class AdminDestinationsController {
  constructor(private readonly destinationsService: DestinationsService) {}

  // ================= PICKUP LOCATIONS =================
  @Get('pickup-locations')
  @ApiOperation({ summary: 'List all pickup locations (Admin)' })
  async listPickupLocations(): Promise<PickupLocationDto[]> {
    return this.destinationsService.listPickupLocations(false);
  }

  @Post('pickup-locations')
  @ApiOperation({ summary: 'Create new pickup location (Admin)' })
  async createPickupLocation(
    @Body() dto: CreatePickupLocationDto,
  ): Promise<PickupLocationDto> {
    return this.destinationsService.createPickupLocation(dto);
  }

  @Patch('pickup-locations/:id')
  @ApiOperation({ summary: 'Update pickup location (Admin)' })
  async updatePickupLocation(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: UpdatePickupLocationDto,
  ): Promise<PickupLocationDto> {
    return this.destinationsService.updatePickupLocation(id, dto);
  }

  // ================= SHALOM AGENCIES =================
  @Get('shalom-agencies')
  @ApiOperation({ summary: 'List all Shalom agencies (Admin)' })
  async listShalomAgencies(): Promise<ShalomAgencyDto[]> {
    return this.destinationsService.listShalomAgencies(false);
  }

  @Post('shalom-agencies')
  @ApiOperation({ summary: 'Create Shalom agency (Admin)' })
  async createShalomAgency(
    @Body() dto: CreateShalomAgencyDto,
  ): Promise<ShalomAgencyDto> {
    return this.destinationsService.createShalomAgency(dto);
  }

  @Patch('shalom-agencies/:id')
  @ApiOperation({ summary: 'Update Shalom agency (Admin)' })
  async updateShalomAgency(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: UpdateShalomAgencyDto,
  ): Promise<ShalomAgencyDto> {
    return this.destinationsService.updateShalomAgency(id, dto);
  }
}
