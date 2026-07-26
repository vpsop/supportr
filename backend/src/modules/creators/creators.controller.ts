import {
    Controller,
    Get,
    Patch,
    Post,
    Param,
    Body,
    UseGuards,
    UploadedFile,
    UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import { CreatorsService } from './creators.service';
import { StorageService } from '../storage/storage.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateTippingPreferencesDto } from './dto/update-tipping-preferences.dto';
import { type JwtPayload } from '../../common/types/jwt-payload.type';

@Controller({ path: 'creators', version: '1' })
export class CreatorsController {
    constructor(
        private readonly creatorsService: CreatorsService,
        private readonly storageService: StorageService,
    ) {}

    @Get(':username')
    async getPublicProfile(@Param('username') username: string) {
        return this.creatorsService.getPublicProfile(username);
    }

    @Patch('me/profile')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.Creator)
    async updateProfile(
        @CurrentUser() user: JwtPayload,
        @Body() dto: UpdateProfileDto,
    ) {
        return this.creatorsService.updateProfile(user.sub, dto);
    }

    @Patch('me/tipping')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.Creator)
    async updateTippingPreferences(
        @CurrentUser() user: JwtPayload,
        @Body() dto: UpdateTippingPreferencesDto,
    ) {
        return this.creatorsService.updateTippingPreferences(user.sub, dto);
    }

    @Post('me/avatar')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.Creator)
    @UseInterceptors(FileInterceptor('file'))
    async uploadAvatar(
        @CurrentUser() user: JwtPayload,
        @UploadedFile() file: Express.Multer.File,
    ) {
        const key = `avatars/${user.sub}/${Date.now()}-${file.originalname}`;
        const url = await this.storageService.upload(file, key);
        return this.creatorsService.updateAvatar(user.sub, url);
    }

    @Post('me/cover')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.Creator)
    @UseInterceptors(FileInterceptor('file'))
    async uploadCover(
        @CurrentUser() user: JwtPayload,
        @UploadedFile() file: Express.Multer.File,
    ) {
        const key = `covers/${user.sub}/${Date.now()}-${file.originalname}`;
        const url = await this.storageService.upload(file, key);
        return this.creatorsService.updateCoverImage(user.sub, url);
    }
}
