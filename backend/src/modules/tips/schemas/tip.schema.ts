import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type TipDocument = HydratedDocument<Tip>;

export enum TipStatus {
    Pending = 'pending',
    Success = 'success',
    Failed = 'failed',
    Refunded = 'refunded',
}

@Schema({ timestamps: true, collection: 'tips' })
export class Tip {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
    creatorId: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'CreatorProfile', required: true })
    creatorProfileId: Types.ObjectId;

    @Prop({ type: String, required: true, trim: true })
    supporterName: string;

    @Prop({
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        index: true,
    })
    supporterEmail: string;

    @Prop({ type: Types.ObjectId, ref: 'User', default: null })
    supporterId: Types.ObjectId | null;

    @Prop({ type: String, default: null, maxlength: 500 })
    message: string | null;

    @Prop({ type: Boolean, default: false })
    isAnonymous: boolean;

    @Prop({ type: Number, required: true })
    amount: number; // in paise

    @Prop({ type: String, default: 'INR' })
    currency: string;

    @Prop({ type: Types.ObjectId, ref: 'Payment', default: null })
    paymentId: Types.ObjectId | null;

    @Prop({ type: String, enum: TipStatus, default: TipStatus.Pending })
    status: TipStatus;

    createdAt: Date;

    updatedAt: Date;
}

export const TipSchema = SchemaFactory.createForClass(Tip);
TipSchema.index({ creatorId: 1, createdAt: -1 });
TipSchema.index({ supporterEmail: 1 });
TipSchema.index({ supporterId: 1 });
TipSchema.index({ status: 1 });
