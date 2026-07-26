import { Injectable } from '@nestjs/common';
import { TipsService } from '../tips/tips.service';
import { CreatorsService } from '../creators/creators.service';

@Injectable()
export class AnalyticsService {
    constructor(
        private readonly tipsService: TipsService,
        private readonly creatorsService: CreatorsService,
    ) {}

    async getCreatorAnalytics(userId: string) {
        const profile = await this.creatorsService.findByUserId(userId);
        if (!profile) return null;

        const creatorId = (profile.userId as { toString(): string }).toString();
        const [stats, earningsOverview] = await Promise.all([
            this.tipsService.getCreatorStats(creatorId),
            this.tipsService.getEarningsOverview(creatorId, 30),
        ]);

        return {
            viewCount: profile.viewCount,
            totalSupporters: stats.totalSupporters,
            averageTip: stats.averageTip,
            totalEarnings: stats.totalEarnings,
            earningsOverview,
        };
    }

    getPlatformAnalytics() {
        // Platform-wide summary for admin
        return {
            message: 'To be implemented later',
        };
    }
}
