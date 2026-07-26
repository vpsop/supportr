import {
    Controller,
    Get,
    Patch,
    Post,
    Param,
    Query,
    Body,
    UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import { AdminService } from './admin.service';
import { type JwtPayload } from '../../common/types/jwt-payload.type';

@Controller({ path: 'admin', version: '1' })
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.Admin)
export class AdminController {
    constructor(private readonly adminService: AdminService) {}

    @Get('creators')
    async getCreators(
        @Query('page') page = 1,
        @Query('limit') limit = 20,
        @Query('search') search?: string,
        @Query('isVerified') isVerified?: string,
    ) {
        const verified =
            isVerified !== undefined ? isVerified === 'true' : undefined;
        return this.adminService.getCreators(
            Number(page),
            Number(limit),
            search,
            verified,
        );
    }

    @Patch('creators/:id/verify')
    async toggleVerification(
        @Param('id') id: string,
        @Body('isVerified') isVerified: boolean,
        @CurrentUser() user: JwtPayload,
    ) {
        return this.adminService.toggleVerification(id, isVerified, user.sub);
    }

    @Get('supporters')
    async getSupporters(@Query('page') page = 1, @Query('limit') limit = 20) {
        return this.adminService.getSupporters(Number(page), Number(limit));
    }

    @Get('payments')
    async getPayments(
        @Query('page') page = 1,
        @Query('limit') limit = 20,
        @Query('status') status?: string,
    ) {
        return this.adminService.getPayments(
            Number(page),
            Number(limit),
            status,
        );
    }

    @Post('payments/:id/refund')
    async refundPayment(
        @Param('id') id: string,
        @CurrentUser() user: JwtPayload,
    ) {
        return this.adminService.refundPayment(id, user.sub);
    }

    @Get('webhook-logs')
    async getWebhookLogs(@Query('page') page = 1, @Query('limit') limit = 20) {
        return this.adminService.getWebhookLogs(Number(page), Number(limit));
    }

    @Get('audit-logs')
    async getAuditLogs(@Query('page') page = 1, @Query('limit') limit = 20) {
        return this.adminService.getAuditLogs(Number(page), Number(limit));
    }
}
