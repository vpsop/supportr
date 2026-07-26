import {
    Injectable,
    NotFoundException,
    Logger,
    Inject,
    forwardRef,
} from '@nestjs/common';
import { TipsRepository } from './tips.repository';
import { PaymentsService } from '../payments/payments.service';
import { CreatorsRepository } from '../creators/creators.repository';
import { UsersRepository } from '../users/users.repository';
import { AuditService } from '../audit/audit.service';
import { CreateTipDto } from './dto/create-tip.dto';
import { TipStatus } from './schemas/tip.schema';
import { Types } from 'mongoose';

@Injectable()
export class TipsService {
    private readonly logger = new Logger(TipsService.name);

    constructor(
        private readonly tipsRepository: TipsRepository,
        @Inject(forwardRef(() => PaymentsService))
        private readonly paymentsService: PaymentsService,
        private readonly creatorsRepository: CreatorsRepository,
        private readonly usersRepository: UsersRepository,
        private readonly auditService: AuditService,
    ) {}

    async createTip(
        dto: CreateTipDto,
        supporterId?: string,
    ): Promise<{
        tipId: string;
        orderId: string;
        razorpayKeyId: string;
        amount: number;
        currency: string;
    }> {
        // Resolve creator
        const creatorProfile = await this.creatorsRepository.findByUsername(
            dto.creatorUsername,
        );
        if (!creatorProfile) {
            throw new NotFoundException(
                `Creator @${dto.creatorUsername} not found`,
            );
        }

        const creatorUser = await this.usersRepository.findById(
            (creatorProfile.userId as { toString(): string }).toString(),
        );
        if (!creatorUser) {
            throw new NotFoundException('Creator account not found');
        }

        // Create tip record
        const tip = await this.tipsRepository.create({
            creatorId: creatorProfile.userId,
            creatorProfileId: creatorProfile._id,
            supporterName: dto.supporterName,
            supporterEmail: dto.supporterEmail,
            supporterId: supporterId ? new Types.ObjectId(supporterId) : null,
            message: dto.message ?? null,
            isAnonymous: dto.isAnonymous ?? false,
            amount: dto.amount,
            currency: 'INR',
            status: TipStatus.Pending,
        });

        const tipId = (tip._id as { toString(): string }).toString();

        // Create Razorpay order
        const order = await this.paymentsService.createOrder(tipId, dto.amount);

        await this.auditService.log({
            actorId: supporterId ?? null,
            action: 'tip.created',
            entity: 'Tip',
            entityId: tipId,
            meta: {
                creatorUsername: dto.creatorUsername,
                amount: dto.amount,
                isGuest: !supporterId,
            },
        });

        return {
            tipId,
            orderId: order.orderId,
            razorpayKeyId: order.razorpayKeyId,
            amount: order.amount,
            currency: order.currency,
        };
    }

    async getStatus(tipId: string): Promise<{ status: TipStatus }> {
        const tip = await this.tipsRepository.findById(tipId);
        if (!tip) throw new NotFoundException('Tip not found');
        return { status: tip.status };
    }

    async getMyTips(supporterId: string, page: number, limit: number) {
        const { items, total } = await this.tipsRepository.findBySupporterId(
            supporterId,
            page,
            limit,
        );
        return {
            items,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async claimTips(
        supporterId: string,
        email: string,
    ): Promise<{ claimed: number }> {
        const count = await this.tipsRepository.claimTipsByEmail(
            email,
            supporterId,
        );

        if (count > 0) {
            await this.auditService.log({
                actorId: supporterId,
                action: 'tips.claimed',
                entity: 'Tip',
                meta: { email, count },
            });
        }

        return { claimed: count };
    }

    async getUnclaimedCount(email: string): Promise<number> {
        const tips = await this.tipsRepository.findUnclaimedByEmail(email);
        return tips.length;
    }

    async findByCreatorId(
        creatorId: string,
        filter: Record<string, unknown>,
        page: number,
        limit: number,
        sortField: string,
        sortOrder: 'asc' | 'desc',
    ) {
        const { items, total } = await this.tipsRepository.findByCreatorId(
            creatorId,
            filter,
            page,
            limit,
            sortField,
            sortOrder,
        );
        return {
            items,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async getCreatorStats(creatorId: string) {
        return this.tipsRepository.aggregateCreatorStats(creatorId);
    }

    async getEarningsOverview(creatorId: string, days: number) {
        return this.tipsRepository.getEarningsOverview(creatorId, days);
    }
}
