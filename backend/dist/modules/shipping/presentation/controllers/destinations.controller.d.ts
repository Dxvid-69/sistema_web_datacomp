import { DestinationsService } from '../../application/services/destinations.service';
import { PickupLocationDto, ShalomAgencyDto } from '../dto/destinations.dto';
export declare class DestinationsController {
    private readonly destinationsService;
    constructor(destinationsService: DestinationsService);
    listPickupLocations(): Promise<PickupLocationDto[]>;
    listShalomAgencies(): Promise<ShalomAgencyDto[]>;
}
