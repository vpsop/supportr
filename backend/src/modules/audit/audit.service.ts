import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter } from 'mongoose';
import { AuditLog, AuditLogDocument } from './schemas/audit-log.schema';

export interface AuditLogInput {
    actorId?: string | null;
    action: string;
    entity: string;
    entityId?: string | null;
    meta?: Record<string, unknown>;
    ip?: string | null;
    userAgent?: string | null;
}

@Injectable()
export class AuditService {
    constructor(
        @InjectModel(AuditLog.name)
        private readonly auditLogModel: Model<AuditLogDocument>,
    ) {}

    async log(input: AuditLogInput): Promise<void> {
        await this.auditLogModel.create({
            actorId: input.actorId ?? null,
            action: input.action,
            entity: input.entity,
            entityId: input.entityId ?? null,
            meta: input.meta ?? {},
            ip: input.ip ?? null,
            userAgent: input.userAgent ?? null,
        });
    }

    async findPaginated(
        filter: QueryFilter<AuditLog>,
        page: number,
        limit: number,
    ): Promise<{ items: AuditLogDocument[]; total: number }> {
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            this.auditLogModel
                .find(filter)
                .populate('actorId', 'email role')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .exec(),
            this.auditLogModel.countDocuments(filter).exec(),
        ]);
        return { items, total };
    }
}
