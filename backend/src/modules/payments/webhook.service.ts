import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { PaymentsRepository } from './payments.repository';
import { TipsRepository } from '../tips/tips.repository';
import { MailService } from '../mail/mail.service';
import { AuditService } from '../audit/audit.service';
import { PaymentStatus } from './schemas/payment.schema';
import { TipStatus } from '../tips/schemas/tip.schema';
import { EnvService } from 'src/config/env.service';

@Injectable()
export class WebhookService {
    private readonly logger = new Logger(WebhookService.name);

    constructor(
        private readonly paymentsRepository: PaymentsRepository,
        private readonly tipsRepository: TipsRepository,
        private readonly mailService: MailService,
        private readonly auditService: AuditService,
        private readonly envService: EnvService,
    ) {}

    verifySignature(rawBody: Buffer, signature: string): boolean {
        const secret = this.envService.razorpayWebhookSecret;
        const expected = crypto
            .createHmac('sha256', secret)
            .update(rawBody)
            .digest('hex');

        return crypto.timingSafeEqual(
            Buffer.from(expected, 'hex'),
            Buffer.from(signature, 'hex'),
        );
    }

    async processWebhook(payload: Record<string, unknown>): Promise<void> {
        const event = payload['event'] as string;
        const entity = (payload['payload'] as Record<string, unknown>)?.[
            'payment'
        ] as Record<string, unknown>;
        const paymentEntity = entity?.['entity'] as Record<string, unknown>;

        if (!paymentEntity) {
            this.logger.warn(
                `Webhook received with no payment entity: ${event}`,
            );
            return;
        }

        const razorpayPaymentId = paymentEntity['id'] as string;
        const razorpayOrderId = paymentEntity['order_id'] as string;

        // Create webhook log
        const webhookLog = await this.paymentsRepository.createWebhookLog({
            event,
            razorpayPaymentId,
            razorpayOrderId,
            rawPayload: payload,
        });

        // Idempotency check so that its not processed twicee
        const alreadyProcessed =
            await this.paymentsRepository.isAlreadyProcessed(razorpayPaymentId);

        if (alreadyProcessed) {
            this.logger.log(
                `Duplicate webhook for payment ${razorpayPaymentId} — skipped`,
            );
            return;
        }

        try {
            if (event === 'payment.captured') {
                await this.handlePaymentCaptured(
                    razorpayOrderId,
                    razorpayPaymentId,
                );
            } else if (event === 'payment.failed') {
                await this.handlePaymentFailed(razorpayOrderId, paymentEntity);
            } else {
                this.logger.log(`Unhandled webhook event: ${event}`);
            }

            await this.paymentsRepository.markWebhookProcessed(
                (webhookLog._id as { toString(): string }).toString(),
            );
        } catch (error) {
            const errMsg =
                error instanceof Error ? error.message : String(error);
            this.logger.error(`Error processing webhook ${event}: ${errMsg}`);
            await this.paymentsRepository.markWebhookProcessed(
                (webhookLog._id as { toString(): string }).toString(),
                errMsg,
            );
        }
    }

    private async handlePaymentCaptured(
        razorpayOrderId: string,
        razorpayPaymentId: string,
    ): Promise<void> {
        const payment =
            await this.paymentsRepository.findByOrderId(razorpayOrderId);
        if (!payment) {
            this.logger.error(
                `Payment not found for order: ${razorpayOrderId}`,
            );
            return;
        }

        // Update payment record
        await this.paymentsRepository.updateByOrderId(razorpayOrderId, {
            razorpayPaymentId,
            status: PaymentStatus.Captured,
        });

        // Update tip status
        const tip = await this.tipsRepository.updateById(
            (payment.tipId as { toString(): string }).toString(),
            { status: TipStatus.Success },
        );

        if (!tip) {
            this.logger.error(
                `Tip not found for payment: ${(payment._id as { toString(): string }).toString()}`,
            );
            return;
        }

        // Audit log
        await this.auditService.log({
            action: 'payment.captured',
            entity: 'Payment',
            entityId: (payment._id as { toString(): string }).toString(),
            meta: { razorpayPaymentId, razorpayOrderId, amount: tip.amount },
        });

        // Send emails (Todo: replace with background job later)
        void this.mailService
            .sendPaymentSuccess(
                tip.supporterEmail,
                tip.supporterName,
                tip.creatorId.toString(),
                tip.amount,
                (tip._id as { toString(): string }).toString(),
            )
            .catch((err) =>
                this.logger.error('Failed to send payment success email', err),
            );

        this.logger.log(
            `Payment captured: ${razorpayPaymentId} for tip ${(tip._id as { toString(): string }).toString()}`,
        );
    }

    private async handlePaymentFailed(
        razorpayOrderId: string,
        paymentEntity: Record<string, unknown>,
    ): Promise<void> {
        const failureReason =
            (paymentEntity['error_description'] as string) ?? 'Payment failed';

        const payment =
            await this.paymentsRepository.findByOrderId(razorpayOrderId);
        if (!payment) {
            this.logger.error(
                `Payment not found for order: ${razorpayOrderId}`,
            );
            return;
        }

        await this.paymentsRepository.updateByOrderId(razorpayOrderId, {
            status: PaymentStatus.Failed,
            failureReason,
        });

        const tip = await this.tipsRepository.updateById(
            (payment.tipId as { toString(): string }).toString(),
            { status: TipStatus.Failed },
        );

        if (tip) {
            await this.auditService.log({
                action: 'payment.failed',
                entity: 'Payment',
                entityId: (payment._id as { toString(): string }).toString(),
                meta: { razorpayOrderId, failureReason, amount: tip.amount },
            });

            void this.mailService
                .sendPaymentFailed(
                    tip.supporterEmail,
                    tip.supporterName,
                    tip.creatorId.toString(),
                    tip.amount,
                )
                .catch((err) =>
                    this.logger.error(
                        'Failed to send payment failed email',
                        err,
                    ),
                );
        }

        this.logger.log(
            `Payment failed: ${razorpayOrderId} — ${failureReason}`,
        );
    }
}
