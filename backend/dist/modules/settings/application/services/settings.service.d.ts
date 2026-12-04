import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { StoreSettingResponseDto, UpdateStoreSettingRequestDto } from '../../presentation/dto/settings.dto';
export declare class SettingsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getSettings(): Promise<StoreSettingResponseDto>;
    updateSettings(dto: UpdateStoreSettingRequestDto): Promise<StoreSettingResponseDto>;
    private toResponse;
}
