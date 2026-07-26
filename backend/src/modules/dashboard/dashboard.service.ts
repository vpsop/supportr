import { Injectable } from '@nestjs/common';
import { TipsService } from '../tips/tips.service';

@Injectable()
export class DashboardService {
    constructor(private readonly tipsService: TipsService) {}

    async getCreatorStats(creatorId: string) {
        return this.tipsService.getCreatorStats(creatorId);
    }

    async getCreatorTips(
        creatorId: string,
        page: number,
        limit: number,
        sortField: string,
        sortOrder: 'asc' | 'desc',
        status?: string,
        dateFrom?: string,
        dateTo?: string,
    ) {
        const filter: Record<string, unknown> = {};
        if (status) filter['status'] = status;
        if (dateFrom || dateTo) {
            filter['createdAt'] = {};
            if (dateFrom)
                (filter['createdAt'] as Record<string, unknown>)['$gte'] =
                    new Date(dateFrom);
            if (dateTo)
                (filter['createdAt'] as Record<string, unknown>)['$lte'] =
                    new Date(dateTo);
        }
        return this.tipsService.findByCreatorId(
            creatorId,
            filter,
            page,
            limit,
            sortField,
            sortOrder,
        );
    }
}
