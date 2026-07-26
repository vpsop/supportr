import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { Role } from '../../../common/constants/roles.enum';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true, collection: 'users' })
export class User {
    @Prop({
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    })
    email: string;

    @Prop({ type: String, required: true, select: false })
    passwordHash: string;

    @Prop({ type: String, enum: Role, default: Role.Supporter })
    role: Role;

    @Prop({ type: Boolean, default: false })
    isEmailVerified: boolean;

    @Prop({ type: String, select: false, default: null })
    emailVerificationToken: string | null;

    @Prop({ type: Date, select: false, default: null })
    emailVerificationTokenExpiry: Date | null;

    @Prop({ type: String, select: false, default: null })
    passwordResetToken: string | null;

    @Prop({ type: Date, select: false, default: null })
    passwordResetTokenExpiry: Date | null;

    // Populated by Mongoose timestamps
    createdAt: Date;
    updatedAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Indexes
UserSchema.index({ email: 1 }, { unique: true });
