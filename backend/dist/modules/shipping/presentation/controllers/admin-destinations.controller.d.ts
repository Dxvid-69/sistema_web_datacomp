import { DestinationsService } from '../../application/services/destinations.service';
import { CreatePickupLocationDto, CreateShalomAgencyDto, PickupLocationDto, ShalomAgencyDto, UpdatePickupLocationDto, UpdateShalomAgencyDto } from '../dto/destinations.dto';
export declare class AdminDestinationsController {
    private readonly destinationsService;
    constructor(destinationsService: DestinationsService);
    listPickupLocations(): Promise<PickupLocationDto[]>;
    createPickupLocation(dto: CreatePickupLocationDto): Promise<PickupLocationDto>;
    updatePickupLocation(id: bigint, dto: UpdatePickupLocationDto): Promise<PickupLocationDto>;
    listShalomAgencies(): Promise<ShalomAgencyDto[]>;
    createShalomAgency(dto: CreateShalomAgencyDto): Promise<ShalomAgencyDto>;
    updateShalomAgency(id: bigint, dto: UpdateShalomAgencyDto): Promise<ShalomAgencyDto>;
}
