import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter } from 'mongoose';
import {
    CreatorProfile,
    CreatorProfileDocument,
} from './schemas/creator-profile.schema';

@Injectable()
export class CreatorsRepository {
    constructor(
        @InjectModel(CreatorProfile.name)
        private readonly creatorModel: Model<CreatorProfileDocument>,
    ) {}

    async create(
        data: Partial<CreatorProfile>,
    ): Promise<CreatorProfileDocument> {
        return this.creatorModel.create(data);
    }

    async findByUsername(
        username: string,
    ): Promise<CreatorProfileDocument | null> {
        return this.creatorModel
            .findOne({ username: username.toLowerCase() })
            .exec();
    }

    async findByUserId(userId: string): Promise<CreatorProfileDocument | null> {
        return this.creatorModel.findOne({ userId }).exec();
    }

    async findById(id: string): Promise<CreatorProfileDocument | null> {
        return this.creatorModel.findById(id).exec();
    }

    async updateByUserId(
        userId: string,
        data: Partial<CreatorProfile>,
    ): Promise<CreatorProfileDocument | null> {
        return this.creatorModel
            .findOneAndUpdate({ userId }, { $set: data }, { new: true })
            .exec();
    }

    async incrementViewCount(username: string): Promise<void> {
        await this.creatorModel
            .updateOne({ username }, { $inc: { viewCount: 1 } })
            .exec();
    }

    async updateTippingPreferences(
        userId: string,
        prefs: Partial<CreatorProfile['tippingPreferences']>,
    ): Promise<CreatorProfileDocument | null> {
        const updateFields = Object.fromEntries(
            Object.entries(prefs).map(([key, value]) => [
                `tippingPreferences.${key}`,
                value,
            ]),
        );
        return this.creatorModel
            .findOneAndUpdate({ userId }, { $set: updateFields }, { new: true })
            .exec();
    }

    async findPaginated(
        filter: QueryFilter<CreatorProfile>,
        page: number,
        limit: number,
        search?: string,
    ): Promise<{ items: CreatorProfileDocument[]; total: number }> {
        const query: QueryFilter<CreatorProfile> = { ...filter };
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { username: { $regex: search, $options: 'i' } },
            ];
        }
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            this.creatorModel
                .find(query)
                .skip(skip)
                .limit(limit)
                .sort({ createdAt: -1 })
                .exec(),
            this.creatorModel.countDocuments(query).exec(),
        ]);
        return { items, total };
    }
}
