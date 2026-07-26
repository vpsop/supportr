import {
    Injectable,
    Logger,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import Razorpay from 'razorpay';
import { Types } from 'mongoose';
import { PaymentsRepository } from './payments.repository';
import { TipsRepository } from '../tips/tips.repository';
import { AuditService } from '../audit/audit.service';
import { PaymentStatus } from './schemas/payment.schema';
import { TipStatus } from '../tips/schemas/tip.schema';
import { EnvService } from 'src/config/env.service';

@Injectable()
export class PaymentsService {
    private readonly razorpay: Razorpay;
    private readonly logger = new Logger(PaymentsService.name);

    constructor(
        private readonly paymentsRepository: PaymentsRepository,
        private readonly tipsRepository: TipsRepository,
        private readonly auditService: AuditService,
        private readonly envService: EnvService,
    ) {
        this.razorpay = new Razorpay({
            key_id: envService.razorpayKeyId,
            key_secret: envService.razorpayKeySecret,
        });
    }

    async createOrder(
        tipId: string,
        amount: number,
        currency = 'INR',
    ): Promise<{
        orderId: string;
        razorpayKeyId: string;
        amount: number;
        currency: string;
    }> {
        const order = await this.razorpay.orders.create({
            amount,
            currency,
            receipt: tipId,
        });

        await this.paymentsRepository.createPayment({
            razorpayOrderId: order.id,
            tipId: new Types.ObjectId(tipId),
            amount,
            currency,
            status: PaymentStatus.Pending,
        });

        return {
            orderId: order.id,
            razorpayKeyId: this.envService.razorpayKeyId,
            amount,
            currency,
        };
    }

    async refund(paymentId: string, actorId: string): Promise<void> {
        const payment =
            await this.paymentsRepository.findPaymentById(paymentId);
        if (!payment) throw new NotFoundException('Payment not found');

        if (payment.status !== PaymentStatus.Captured) {
            throw new BadRequestException(
                'Only captured payments can be refunded',
            );
        }

        if (!payment.razorpayPaymentId) {
            throw new BadRequestException('Payment has no Razorpay payment ID');
        }

        const refund = await this.razorpay.payments.refund(
            payment.razorpayPaymentId,
            {
                amount: payment.amount,
            },
        );

        await this.paymentsRepository.updateByOrderId(payment.razorpayOrderId, {
            status: PaymentStatus.Refunded,
            refundId: refund.id,
        });

        // Update tip status to refunded
        await this.tipsRepository.updateById(
            (payment.tipId as { toString(): string }).toString(),
            { status: TipStatus.Refunded },
        );

        await this.auditService.log({
            actorId,
            action: 'payment.refunded',
            entity: 'Payment',
            entityId: paymentId,
            meta: { refundId: refund.id, amount: payment.amount },
        });

        this.logger.log(`Refund issued: ${refund.id} for payment ${paymentId}`);
    }

    async findPaginatedPayments(
        filter: Record<string, unknown>,
        page: number,
        limit: number,
    ) {
        return this.paymentsRepository.findPaginatedPayments(
            filter,
            page,
            limit,
        );
    }

    async findPaginatedWebhookLogs(
        filter: Record<string, unknown>,
        page: number,
        limit: number,
    ) {
        return this.paymentsRepository.findPaginatedWebhookLogs(
            filter,
            page,
            limit,
        );
    }
}
