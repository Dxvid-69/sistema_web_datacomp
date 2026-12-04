import { SettingsService } from '../../application/services/settings.service';
import { StoreSettingResponseDto, UpdateStoreSettingRequestDto } from '../dto/settings.dto';
export declare class SettingsController {
    private readonly settingsService;
    constructor(settingsService: SettingsService);
    getSettings(): Promise<StoreSettingResponseDto>;
    updateSettings(dto: UpdateStoreSettingRequestDto): Promise<StoreSettingResponseDto>;
}
