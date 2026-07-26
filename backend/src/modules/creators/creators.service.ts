import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatorsRepository } from './creators.repository';
import { CreatorProfileDocument } from './schemas/creator-profile.schema';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateTippingPreferencesDto } from './dto/update-tipping-preferences.dto';

@Injectable()
export class CreatorsService {
    constructor(private readonly creatorsRepository: CreatorsRepository) {}

    async getPublicProfile(username: string): Promise<CreatorProfileDocument> {
        const profile = await this.creatorsRepository.findByUsername(username);
        if (!profile)
            throw new NotFoundException(`Creator @${username} not found`);

        // View count increment
        void this.creatorsRepository.incrementViewCount(username);

        return profile;
    }

    async getMyProfile(userId: string): Promise<CreatorProfileDocument> {
        const profile = await this.creatorsRepository.findByUserId(userId);
        if (!profile) throw new NotFoundException('Creator profile not found');
        return profile;
    }

    async findByUserId(userId: string): Promise<CreatorProfileDocument | null> {
        return this.creatorsRepository.findByUserId(userId);
    }

    async findByUsername(
        username: string,
    ): Promise<CreatorProfileDocument | null> {
        return this.creatorsRepository.findByUsername(username);
    }

    async updateProfile(
        userId: string,
        dto: UpdateProfileDto,
    ): Promise<CreatorProfileDocument> {
        const updated = await this.creatorsRepository.updateByUserId(
            userId,
            dto as unknown as Partial<
                import('./schemas/creator-profile.schema').CreatorProfile
            >,
        );
        if (!updated) throw new NotFoundException('Creator profile not found');
        return updated;
    }

    async updateTippingPreferences(
        userId: string,
        dto: UpdateTippingPreferencesDto,
    ): Promise<CreatorProfileDocument> {
        const updated = await this.creatorsRepository.updateTippingPreferences(
            userId,
            dto,
        );
        if (!updated) throw new NotFoundException('Creator profile not found');
        return updated;
    }

    async updateAvatar(
        userId: string,
        avatarUrl: string,
    ): Promise<CreatorProfileDocument> {
        const updated = await this.creatorsRepository.updateByUserId(userId, {
            avatar: avatarUrl,
        });
        if (!updated) throw new NotFoundException('Creator profile not found');
        return updated;
    }

    async updateCoverImage(
        userId: string,
        coverUrl: string,
    ): Promise<CreatorProfileDocument> {
        const updated = await this.creatorsRepository.updateByUserId(userId, {
            coverImage: coverUrl,
        });
        if (!updated) throw new NotFoundException('Creator profile not found');
        return updated;
    }

    async findPaginated(
        filter: Record<string, unknown>,
        page: number,
        limit: number,
        search?: string,
    ) {
        return this.creatorsRepository.findPaginated(
            filter,
            page,
            limit,
            search,
        );
    }
}
