import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
    constructor(private readonly usersRepository: UsersRepository) {}

    async findById(id: string): Promise<UserDocument> {
        const user = await this.usersRepository.findById(id);
        if (!user) throw new NotFoundException('User not found');
        return user;
    }

    async findByEmail(email: string): Promise<UserDocument | null> {
        return this.usersRepository.findByEmail(email);
    }

    async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
        return this.usersRepository.findByEmailWithPassword(email);
    }

    async findByEmailWithTokens(email: string): Promise<UserDocument | null> {
        return this.usersRepository.findByEmailWithTokens(email);
    }

    async findByVerificationToken(token: string): Promise<UserDocument | null> {
        return this.usersRepository.findByVerificationToken(token);
    }

    async findByResetToken(token: string): Promise<UserDocument | null> {
        return this.usersRepository.findByResetToken(token);
    }

    async updateById(
        id: string,
        data: Record<string, unknown>,
    ): Promise<UserDocument | null> {
        return this.usersRepository.updateById(id, data);
    }

    async findPaginated(
        filter: Record<string, unknown>,
        page: number,
        limit: number,
    ) {
        return this.usersRepository.findPaginated(filter, page, limit);
    }
}
