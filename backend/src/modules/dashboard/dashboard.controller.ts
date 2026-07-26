import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import { DashboardService } from './dashboard.service';
import { type JwtPayload } from '../../common/types/jwt-payload.type';
import { CreatorsService } from '../creators/creators.service';

@Controller({ path: 'dashboard', version: '1' })
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.Creator)
export class DashboardController {
    constructor(
        private readonly dashboardService: DashboardService,
        private readonly creatorsService: CreatorsService,
    ) {}

    @Get('stats')
    async getStats(@CurrentUser() user: JwtPayload) {
        const profile = await this.creatorsService.findByUserId(user.sub);
        if (!profile) return {};
        return this.dashboardService.getCreatorStats(
            (profile.userId as { toString(): string }).toString(),
        );
    }

    @Get('tips')
    async getTips(
        @CurrentUser() user: JwtPayload,
        @Query('page') page = 1,
        @Query('limit') limit = 20,
        @Query('sortBy') sortBy = 'createdAt',
        @Query('sortOrder') sortOrder: 'asc' | 'desc' = 'desc',
        @Query('status') status?: string,
        @Query('dateFrom') dateFrom?: string,
        @Query('dateTo') dateTo?: string,
    ) {
        const profile = await this.creatorsService.findByUserId(user.sub);
        if (!profile)
            return {
                items: [],
                meta: { page: 1, limit: 20, total: 0, totalPages: 0 },
            };

        return this.dashboardService.getCreatorTips(
            (profile.userId as { toString(): string }).toString(),
            Number(page),
            Number(limit),
            sortBy,
            sortOrder,
            status,
            dateFrom,
            dateTo,
        );
    }
}
