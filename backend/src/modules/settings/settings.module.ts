import { Module } from '@nestjs/common';
import { SettingsService } from './application/services/settings.service';
import { SettingsController } from './presentation/controllers/settings.controller';
import { ConfigHistoryCaretaker } from './domain/memento/store-settings.memento';

@Module({
  controllers: [SettingsController],
  providers: [SettingsService, ConfigHistoryCaretaker],
  exports: [SettingsService, ConfigHistoryCaretaker],
})
export class SettingsModule {}
