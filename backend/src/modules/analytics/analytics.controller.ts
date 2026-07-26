import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import { AnalyticsService } from './analytics.service';
import { type JwtPayload } from '../../common/types/jwt-payload.type';

@Controller({ path: 'analytics', version: '1' })
@UseGuards(JwtAuthGuard, RolesGuard)
export class AnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) {}

    @Get('creator')
    @Roles(Role.Creator)
    async getCreatorAnalytics(@CurrentUser() user: JwtPayload) {
        return this.analyticsService.getCreatorAnalytics(user.sub);
    }

    @Get('admin')
    @Roles(Role.Admin)
    getPlatformAnalytics() {
        return this.analyticsService.getPlatformAnalytics();
    }
}
