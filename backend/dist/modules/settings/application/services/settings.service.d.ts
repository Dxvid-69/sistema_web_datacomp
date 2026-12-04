import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { StoreSettingResponseDto, UpdateStoreSettingRequestDto } from '../../presentation/dto/settings.dto';
import { ConfigHistoryCaretaker } from '../../domain/memento/store-settings.memento';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
export declare class SettingsService {
    private readonly prisma;
    private readonly historyCaretaker;
    private readonly eventBus?;
    constructor(prisma: PrismaService, historyCaretaker: ConfigHistoryCaretaker, eventBus?: DomainEventBus | undefined);
    getSettings(): Promise<StoreSettingResponseDto>;
    updateSettings(dto: UpdateStoreSettingRequestDto): Promise<StoreSettingResponseDto>;
    getSettingsHistory(): {
        capturedAt: string;
        state: import("../../domain/memento/store-settings.memento").StoreSettingsSnapshot;
    }[];
    restoreLastSnapshot(): Promise<StoreSettingResponseDto>;
    private toResponse;
}
