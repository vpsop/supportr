import {
    Controller,
    Post,
    Req,
    Headers,
    HttpCode,
    HttpStatus,
    BadRequestException,
    Logger,
} from '@nestjs/common';
import { WebhookService } from './webhook.service';
import { type Request } from 'express';

@Controller({ path: 'webhooks', version: '1' })
export class WebhookController {
    private readonly logger = new Logger(WebhookController.name);

    constructor(private readonly webhookService: WebhookService) {}

    @Post('razorpay')
    @HttpCode(HttpStatus.OK)
    handleRazorpayWebhook(
        @Req() req: Request,
        @Headers('x-razorpay-signature') signature: string,
    ) {
        const rawBody: Buffer | undefined = req['rawBody'] as
            Buffer | undefined;

        if (!rawBody) {
            this.logger.error('Webhook received with no raw body');
            throw new BadRequestException('Missing request body');
        }

        if (!signature) {
            this.logger.error('Webhook received with no signature');
            throw new BadRequestException('Missing signature header');
        }

        const isValid = this.webhookService.verifySignature(rawBody, signature);
        if (!isValid) {
            this.logger.warn('Webhook signature verification failed');
            throw new BadRequestException('Invalid signature');
        }

        let payload: Record<string, unknown>;
        try {
            payload = JSON.parse(rawBody.toString()) as Record<string, unknown>;
        } catch {
            throw new BadRequestException('Invalid JSON payload');
        }

        void this.webhookService
            .processWebhook(payload)
            .catch((err) => this.logger.error('Webhook processing error', err));

        return { received: true };
    }
}
