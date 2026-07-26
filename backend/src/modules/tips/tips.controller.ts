import {
    Controller,
    Post,
    Get,
    Body,
    Param,
    Query,
    UseGuards,
    HttpCode,
    HttpStatus,
    Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import { TipsService } from './tips.service';
import { CreateTipDto } from './dto/create-tip.dto';
import { type JwtPayload } from '../../common/types/jwt-payload.type';

@Controller({ path: 'tips', version: '1' })
export class TipsController {
    constructor(private readonly tipsService: TipsService) {}

    @Post()
    async createTip(
        @Body() dto: CreateTipDto,
        @Request() req: { user?: JwtPayload },
    ) {
        const supporterId = req.user?.sub;
        return this.tipsService.createTip(dto, supporterId);
    }

    @Get('status/:tipId')
    async getTipStatus(@Param('tipId') tipId: string) {
        return this.tipsService.getStatus(tipId);
    }

    @Get('me')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.Supporter)
    async getMyTips(
        @CurrentUser() user: JwtPayload,
        @Query('page') page = 1,
        @Query('limit') limit = 20,
    ) {
        return this.tipsService.getMyTips(
            user.sub,
            Number(page),
            Number(limit),
        );
    }

    @Post('claim')
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.Supporter)
    async claimTips(@CurrentUser() user: JwtPayload) {
        return this.tipsService.claimTips(user.sub, user.email);
    }
}
