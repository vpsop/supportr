import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter, Types } from 'mongoose';
import { Tip, TipDocument, TipStatus } from './schemas/tip.schema';

interface OverallStats {
    total: number;
    count: number;
}

interface TotalStats {
    total: number;
}

interface AverageStats {
    avg: number;
}

@Injectable()
export class TipsRepository {
    constructor(
        @InjectModel(Tip.name) private readonly tipModel: Model<TipDocument>,
    ) {}

    async create(data: Partial<Tip>): Promise<TipDocument> {
        return this.tipModel.create(data);
    }

    async findById(id: string): Promise<TipDocument | null> {
        return this.tipModel.findById(id).exec();
    }

    async updateById(
        id: string,
        data: Partial<Tip>,
    ): Promise<TipDocument | null> {
        return this.tipModel
            .findByIdAndUpdate(id, { $set: data }, { new: true })
            .exec();
    }

    async findByCreatorId(
        creatorId: string,
        filter: QueryFilter<Tip> = {},
        page = 1,
        limit = 20,
        sortField = 'createdAt',
        sortOrder: 'asc' | 'desc' = 'desc',
    ): Promise<{ items: TipDocument[]; total: number }> {
        const query: QueryFilter<Tip> = {
            creatorId: new Types.ObjectId(creatorId),
            ...filter,
        };
        const skip = (page - 1) * limit;
        const sort = { [sortField]: sortOrder === 'desc' ? -1 : 1 } as Record<
            string,
            1 | -1
        >;

        const [items, total] = await Promise.all([
            this.tipModel.find(query).skip(skip).limit(limit).sort(sort).exec(),
            this.tipModel.countDocuments(query).exec(),
        ]);
        return { items, total };
    }

    async findBySupporterEmail(email: string): Promise<TipDocument[]> {
        return this.tipModel
            .find({ supporterEmail: email.toLowerCase() })
            .exec();
    }

    async findUnclaimedByEmail(email: string): Promise<TipDocument[]> {
        return this.tipModel
            .find({ supporterEmail: email.toLowerCase(), supporterId: null })
            .exec();
    }

    async claimTipsByEmail(
        email: string,
        supporterId: string,
    ): Promise<number> {
        const result = await this.tipModel
            .updateMany(
                { supporterEmail: email.toLowerCase(), supporterId: null },
                { $set: { supporterId: new Types.ObjectId(supporterId) } },
            )
            .exec();
        return result.modifiedCount;
    }

    async findBySupporterId(
        supporterId: string,
        page = 1,
        limit = 20,
    ): Promise<{ items: TipDocument[]; total: number }> {
        const query = {
            supporterId: new Types.ObjectId(supporterId),
            status: TipStatus.Success,
        };
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            this.tipModel
                .find(query)
                .populate('creatorProfileId', 'name username avatar')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .exec(),
            this.tipModel.countDocuments(query).exec(),
        ]);
        return { items, total };
    }

    async aggregateCreatorStats(creatorId: string) {
        const now = new Date();
        const startOfDay = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
        );
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const [overall, today, month, avgResult] = await Promise.all([
            this.tipModel.aggregate<OverallStats>([
                {
                    $match: {
                        creatorId: new Types.ObjectId(creatorId),
                        status: TipStatus.Success,
                    },
                },
                {
                    $group: {
                        _id: null,
                        total: { $sum: '$amount' },
                        count: { $sum: 1 },
                    },
                },
            ]),
            this.tipModel.aggregate<TotalStats>([
                {
                    $match: {
                        creatorId: new Types.ObjectId(creatorId),
                        status: TipStatus.Success,
                        createdAt: { $gte: startOfDay },
                    },
                },
                { $group: { _id: null, total: { $sum: '$amount' } } },
            ]),
            this.tipModel.aggregate<TotalStats>([
                {
                    $match: {
                        creatorId: new Types.ObjectId(creatorId),
                        status: TipStatus.Success,
                        createdAt: { $gte: startOfMonth },
                    },
                },
                { $group: { _id: null, total: { $sum: '$amount' } } },
            ]),
            this.tipModel.aggregate<AverageStats>([
                {
                    $match: {
                        creatorId: new Types.ObjectId(creatorId),
                        status: TipStatus.Success,
                    },
                },
                { $group: { _id: null, avg: { $avg: '$amount' } } },
            ]),
        ]);

        return {
            totalEarnings: overall[0]?.total ?? 0,
            totalSupporters: overall[0]?.count ?? 0,
            todayEarnings: today[0]?.total ?? 0,
            monthEarnings: month[0]?.total ?? 0,
            averageTip: Math.round(avgResult[0]?.avg ?? 0),
        };
    }

    async getEarningsOverview(creatorId: string, days = 30) {
        const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
        return this.tipModel.aggregate([
            {
                $match: {
                    creatorId: new Types.ObjectId(creatorId),
                    status: TipStatus.Success,
                    createdAt: { $gte: since },
                },
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: '%Y-%m-%d',
                            date: '$createdAt',
                        },
                    },
                    amount: { $sum: '$amount' },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);
    }

    async countAll(): Promise<number> {
        return this.tipModel.countDocuments().exec();
    }

    async sumAll(): Promise<number> {
        const result = await this.tipModel.aggregate<TotalStats>([
            { $match: { status: TipStatus.Success } },
            { $group: { _id: null, total: { $sum: '$amount' } } },
        ]);

        return result[0]?.total ?? 0;
    }
}
