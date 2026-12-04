import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { CreatePickupLocationDto, CreateShalomAgencyDto, PickupLocationDto, ShalomAgencyDto, UpdatePickupLocationDto, UpdateShalomAgencyDto } from '../../presentation/dto/destinations.dto';
export declare class DestinationsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    listPickupLocations(onlyActive?: boolean): Promise<PickupLocationDto[]>;
    createPickupLocation(dto: CreatePickupLocationDto): Promise<PickupLocationDto>;
    updatePickupLocation(id: bigint, dto: UpdatePickupLocationDto): Promise<PickupLocationDto>;
    listShalomAgencies(onlyActive?: boolean): Promise<ShalomAgencyDto[]>;
    createShalomAgency(dto: CreateShalomAgencyDto): Promise<ShalomAgencyDto>;
    updateShalomAgency(id: bigint, dto: UpdateShalomAgencyDto): Promise<ShalomAgencyDto>;
}
