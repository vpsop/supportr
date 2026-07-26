import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type WebhookLogDocument = HydratedDocument<WebhookLog>;

@Schema({
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'webhook_logs',
})
export class WebhookLog {
    @Prop({ type: String, required: true })
    event: string;

    @Prop({ type: String, default: null })
    razorpayPaymentId: string | null;

    @Prop({ type: String, default: null })
    razorpayOrderId: string | null;

    @Prop({ type: Object, required: true })
    rawPayload: Record<string, unknown>;

    @Prop({ type: Boolean, default: false })
    processed: boolean;

    @Prop({ type: Date, default: null })
    processedAt: Date | null;

    @Prop({ type: String, default: null })
    error: string | null;

    createdAt: Date;
}

export const WebhookLogSchema = SchemaFactory.createForClass(WebhookLog);
WebhookLogSchema.index({ razorpayPaymentId: 1 });
WebhookLogSchema.index({ razorpayOrderId: 1 });
WebhookLogSchema.index({ processed: 1 });
