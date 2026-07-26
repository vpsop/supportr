import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersRepository {
    constructor(
        @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    ) {}

    async create(data: Partial<User>): Promise<UserDocument> {
        return this.userModel.create(data);
    }

    async findById(id: string): Promise<UserDocument | null> {
        return this.userModel.findById(id).exec();
    }

    async findByEmail(email: string): Promise<UserDocument | null> {
        return this.userModel.findOne({ email: email.toLowerCase() }).exec();
    }

    async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
        return this.userModel
            .findOne({ email: email.toLowerCase() })
            .select('+passwordHash')
            .exec();
    }

    async findByEmailWithTokens(email: string): Promise<UserDocument | null> {
        return this.userModel
            .findOne({ email: email.toLowerCase() })
            .select(
                '+emailVerificationToken +emailVerificationTokenExpiry +passwordResetToken +passwordResetTokenExpiry',
            )
            .exec();
    }

    async findByVerificationToken(token: string): Promise<UserDocument | null> {
        return this.userModel
            .findOne({
                emailVerificationToken: token,
                emailVerificationTokenExpiry: { $gt: new Date() },
            })
            .select('+emailVerificationToken +emailVerificationTokenExpiry')
            .exec();
    }

    async findByResetToken(token: string): Promise<UserDocument | null> {
        return this.userModel
            .findOne({
                passwordResetToken: token,
                passwordResetTokenExpiry: { $gt: new Date() },
            })
            .select(
                '+passwordResetToken +passwordResetTokenExpiry +passwordHash',
            )
            .exec();
    }

    async updateById(
        id: string,
        data: Partial<User>,
    ): Promise<UserDocument | null> {
        return this.userModel
            .findByIdAndUpdate(id, { $set: data }, { new: true })
            .exec();
    }

    async findAll(filter: QueryFilter<User> = {}): Promise<UserDocument[]> {
        return this.userModel.find(filter).exec();
    }

    async countDocuments(filter: QueryFilter<User> = {}): Promise<number> {
        return this.userModel.countDocuments(filter).exec();
    }

    async findPaginated(
        filter: QueryFilter<User>,
        page: number,
        limit: number,
    ): Promise<{ items: UserDocument[]; total: number }> {
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            this.userModel
                .find(filter)
                .skip(skip)
                .limit(limit)
                .sort({ createdAt: -1 })
                .exec(),
            this.userModel.countDocuments(filter).exec(),
        ]);
        return { items, total };
    }
}
