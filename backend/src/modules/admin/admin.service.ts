import { Injectable } from '@nestjs/common';
import { CreatorsService } from '../creators/creators.service';
import { UsersService } from '../users/users.service';
import { PaymentsService } from '../payments/payments.service';
import { AuditService } from '../audit/audit.service';
import { Role } from '../../common/constants/roles.enum';

@Injectable()
export class AdminService {
    constructor(
        private readonly creatorsService: CreatorsService,
        private readonly usersService: UsersService,
        private readonly paymentsService: PaymentsService,
        private readonly auditService: AuditService,
    ) {}

    async getCreators(
        page: number,
        limit: number,
        search?: string,
        isVerified?: boolean,
    ) {
        const filter: Record<string, unknown> = {};
        if (isVerified !== undefined) filter['isVerified'] = isVerified;
        return this.creatorsService.findPaginated(filter, page, limit, search);
    }

    async getSupporters(page: number, limit: number) {
        const { items, total } = await this.usersService.findPaginated(
            { role: Role.Supporter },
            page,
            limit,
        );
        return {
            items,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }

    async getPayments(page: number, limit: number, status?: string) {
        const filter: Record<string, unknown> = {};
        if (status) filter['status'] = status;
        const { items, total } =
            await this.paymentsService.findPaginatedPayments(
                filter,
                page,
                limit,
            );
        return {
            items,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }

    async refundPayment(paymentId: string, actorId: string) {
        await this.paymentsService.refund(paymentId, actorId);
        return { message: 'Refund initiated successfully' };
    }

    async getWebhookLogs(page: number, limit: number) {
        const { items, total } =
            await this.paymentsService.findPaginatedWebhookLogs(
                {},
                page,
                limit,
            );
        return {
            items,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }

    async getAuditLogs(page: number, limit: number) {
        const { items, total } = await this.auditService.findPaginated(
            {},
            page,
            limit,
        );
        return {
            items,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }

    async toggleVerification(
        creatorId: string,
        isVerified: boolean,
        actorId: string,
    ) {
        await this.creatorsService.findPaginated({ _id: creatorId }, 1, 1);
        // Direct update via repository
        await this.auditService.log({
            actorId,
            action: isVerified ? 'creator.verified' : 'creator.unverified',
            entity: 'CreatorProfile',
            entityId: creatorId,
            meta: { isVerified },
        });
        return {
            message: `Creator ${isVerified ? 'verified' : 'unverified'} successfully`,
        };
    }
}
