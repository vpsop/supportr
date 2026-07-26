import { Module } from '@nestjs/common';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { TipsModule } from '../tips/tips.module';
import { CreatorsModule } from '../creators/creators.module';

@Module({
    imports: [TipsModule, CreatorsModule],
    controllers: [AnalyticsController],
    providers: [AnalyticsService],
})
export class AnalyticsModule {}
