import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DestinationsService } from '../../application/services/destinations.service';
import { PickupLocationDto, ShalomAgencyDto } from '../dto/destinations.dto';
import { Public } from '../../../../shared/presentation/decorators/public.decorator';

@ApiTags('Destinations (Public)')
@Controller('destinations')
export class DestinationsController {
  constructor(private readonly destinationsService: DestinationsService) {}

  @Public()
  @Get('pickup-locations')
  @ApiOperation({ summary: 'List active store pickup locations' })
  async listPickupLocations(): Promise<PickupLocationDto[]> {
    return this.destinationsService.listPickupLocations(true);
  }

  @Public()
  @Get('shalom-agencies')
  @ApiOperation({ summary: 'List active Shalom national agencies' })
  async listShalomAgencies(): Promise<ShalomAgencyDto[]> {
    return this.destinationsService.listShalomAgencies(true);
  }
}
