import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CreatorProfileDocument = HydratedDocument<CreatorProfile>;

export class SocialLinks {
    @Prop({ type: String, default: null })
    twitter: string | null;

    @Prop({ type: String, default: null })
    instagram: string | null;

    @Prop({ type: String, default: null })
    youtube: string | null;

    @Prop({ type: String, default: null })
    linkedin: string | null;

    @Prop({ type: String, default: null })
    github: string | null;
}

export class TippingPreferences {
    @Prop({ type: Number, default: 100 })
    defaultAmount: number; // in paise

    @Prop({ type: String, default: 'Coffee' })
    tipLabel: string;

    @Prop({ type: String, default: 'Thank you for your support!' })
    thankYouMessage: string;

    @Prop({ type: Boolean, default: true })
    showRecentSupporters: boolean;
}

@Schema({ timestamps: true, collection: 'creator_profiles' })
export class CreatorProfile {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
    userId: Types.ObjectId;

    @Prop({
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true,
    })
    username: string;

    @Prop({ type: String, required: true, trim: true })
    name: string;

    @Prop({ type: String, default: null })
    bio: string | null;

    @Prop({ type: String, default: null })
    avatar: string | null;

    @Prop({ type: String, default: null })
    coverImage: string | null;

    @Prop({ type: String, default: null })
    website: string | null;

    @Prop({ type: SocialLinks, default: () => ({}) })
    socialLinks: SocialLinks;

    @Prop({ type: String, default: null })
    location: string | null;

    @Prop({ type: Boolean, default: false })
    isVerified: boolean;

    @Prop({ type: TippingPreferences, default: () => ({}) })
    tippingPreferences: TippingPreferences;

    @Prop({ type: Number, default: 0 })
    viewCount: number;

    createdAt: Date;

    updatedAt: Date;
}

export const CreatorProfileSchema =
    SchemaFactory.createForClass(CreatorProfile);

CreatorProfileSchema.index({ username: 1 }, { unique: true });
CreatorProfileSchema.index({ userId: 1 }, { unique: true });
