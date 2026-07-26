import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Payment, PaymentSchema } from './schemas/payment.schema';
import { WebhookLog, WebhookLogSchema } from './schemas/webhook-log.schema';
import { PaymentsRepository } from './payments.repository';
import { PaymentsService } from './payments.service';
import { WebhookService } from './webhook.service';
import { WebhookController } from './webhook.controller';
import { TipsModule } from '../tips/tips.module';
import { MailModule } from '../mail/mail.module';
import { AuditModule } from '../audit/audit.module';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Payment.name, schema: PaymentSchema },
            { name: WebhookLog.name, schema: WebhookLogSchema },
        ]),
        forwardRef(() => TipsModule),
        MailModule,
        AuditModule,
    ],
    controllers: [WebhookController],
    providers: [PaymentsRepository, PaymentsService, WebhookService],
    exports: [PaymentsService, PaymentsRepository],
})
export class PaymentsModule {}
