import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PaymentDocument = HydratedDocument<Payment>;

export enum PaymentStatus {
    Pending = 'pending',
    Captured = 'captured',
    Failed = 'failed',
    Refunded = 'refunded',
}

@Schema({ timestamps: true, collection: 'payments' })
export class Payment {
    @Prop({ type: String, required: true, unique: true, index: true })
    razorpayOrderId: string;

    @Prop({ type: String, default: null })
    razorpayPaymentId: string | null;

    @Prop({ type: String, default: null })
    razorpaySignature: string | null;

    @Prop({ type: Types.ObjectId, ref: 'Tip', required: true })
    tipId: Types.ObjectId;

    @Prop({ type: Number, required: true })
    amount: number;

    @Prop({ type: String, default: 'INR' })
    currency: string;

    @Prop({ type: String, enum: PaymentStatus, default: PaymentStatus.Pending })
    status: PaymentStatus;

    @Prop({ type: String, default: null })
    refundId: string | null;

    @Prop({ type: String, default: null })
    failureReason: string | null;

    createdAt: Date;
    updatedAt: Date;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
PaymentSchema.index({ razorpayOrderId: 1 }, { unique: true });
PaymentSchema.index({ tipId: 1 });
