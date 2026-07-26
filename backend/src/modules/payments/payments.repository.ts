import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
    Payment,
    PaymentDocument,
    PaymentStatus,
} from './schemas/payment.schema';
import { WebhookLog, WebhookLogDocument } from './schemas/webhook-log.schema';

interface TotalStats {
    total: number;
}

@Injectable()
export class PaymentsRepository {
    constructor(
        @InjectModel(Payment.name)
        private readonly paymentModel: Model<PaymentDocument>,
        @InjectModel(WebhookLog.name)
        private readonly webhookLogModel: Model<WebhookLogDocument>,
    ) {}

    async createPayment(data: Partial<Payment>): Promise<PaymentDocument> {
        return this.paymentModel.create(data);
    }

    async findByOrderId(
        razorpayOrderId: string,
    ): Promise<PaymentDocument | null> {
        return this.paymentModel.findOne({ razorpayOrderId }).exec();
    }

    async updateByOrderId(
        razorpayOrderId: string,
        data: Partial<Payment>,
    ): Promise<PaymentDocument | null> {
        return this.paymentModel
            .findOneAndUpdate(
                { razorpayOrderId },
                { $set: data },
                { new: true },
            )
            .exec();
    }

    async findPaymentById(id: string): Promise<PaymentDocument | null> {
        return this.paymentModel.findById(id).exec();
    }

    async findPaginatedPayments(
        filter: Record<string, unknown>,
        page: number,
        limit: number,
    ): Promise<{ items: PaymentDocument[]; total: number }> {
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            this.paymentModel
                .find(filter)
                .populate('tipId')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .exec(),
            this.paymentModel.countDocuments(filter).exec(),
        ]);
        return { items, total };
    }

    // Webhook Logs

    async createWebhookLog(
        data: Partial<WebhookLog>,
    ): Promise<WebhookLogDocument> {
        return this.webhookLogModel.create(data);
    }

    async isAlreadyProcessed(razorpayPaymentId: string): Promise<boolean> {
        const existing = await this.webhookLogModel
            .findOne({ razorpayPaymentId, processed: true })
            .exec();
        return !!existing;
    }

    async markWebhookProcessed(
        id: string,
        error?: string,
    ): Promise<WebhookLogDocument | null> {
        return this.webhookLogModel
            .findByIdAndUpdate(
                id,
                {
                    $set: {
                        processed: !error,
                        processedAt: new Date(),
                        error: error ?? null,
                    },
                },
                { new: true },
            )
            .exec();
    }

    async findPaginatedWebhookLogs(
        filter: Record<string, unknown>,
        page: number,
        limit: number,
    ): Promise<{ items: WebhookLogDocument[]; total: number }> {
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            this.webhookLogModel
                .find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .exec(),
            this.webhookLogModel.countDocuments(filter).exec(),
        ]);
        return { items, total };
    }

    async countByStatus(status: PaymentStatus): Promise<number> {
        return this.paymentModel.countDocuments({ status }).exec();
    }

    async totalRevenue(): Promise<number> {
        const result = await this.paymentModel.aggregate<TotalStats>([
            { $match: { status: PaymentStatus.Captured } },
            { $group: { _id: null, total: { $sum: '$amount' } } },
        ]);
        return result[0]?.total ?? 0;
    }
}
