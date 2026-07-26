import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { TipsModule } from '../tips/tips.module';
import { CreatorsModule } from '../creators/creators.module';

@Module({
    imports: [TipsModule, CreatorsModule],
    controllers: [DashboardController],
    providers: [DashboardService],
})
export class DashboardModule {}
