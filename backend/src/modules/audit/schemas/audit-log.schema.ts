import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AuditLogDocument = HydratedDocument<AuditLog>;

@Schema({
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'audit_logs',
})
export class AuditLog {
    @Prop({ type: Types.ObjectId, ref: 'User', default: null })
    actorId: Types.ObjectId | null;

    @Prop({ type: String, required: true })
    action: string;

    @Prop({ type: String, required: true })
    entity: string;

    @Prop({ type: String, default: null })
    entityId: string | null;

    @Prop({ type: Object, default: {} })
    meta: Record<string, unknown>;

    @Prop({ type: String, default: null })
    ip: string | null;

    @Prop({ type: String, default: null })
    userAgent: string | null;

    createdAt: Date;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);

AuditLogSchema.index({ actorId: 1 });
AuditLogSchema.index({ action: 1 });
AuditLogSchema.index({ createdAt: -1 });
