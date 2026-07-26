import { Transform, plainToInstance } from 'class-transformer';
import {
    IsBoolean,
    IsEnum,
    IsInt,
    IsString,
    IsUrl,
    Min,
    validateSync,
} from 'class-validator';
import ms from 'ms';

export enum NodeEnv {
    Development = 'development',
    Production = 'production',
}

export class EnvironmentVariables {
    @IsEnum(NodeEnv)
    NODE_ENV: NodeEnv;

    @Transform(({ value }) => Number(value))
    @IsInt()
    @Min(1)
    PORT: number;

    @IsString()
    MONGODB_DATABASE_URI: string;

    @IsString()
    JWT_SECRET: string;

    @IsString()
    JWT_EXPIRES_IN: ms.StringValue;

    @IsString()
    MAILGUN_API_KEY: string;

    @IsString()
    MAILGUN_DOMAIN: string;

    @IsString()
    MAIL_FROM: string;

    @IsString()
    MAIL_FROM_NAME: string;

    @IsString()
    RAZORPAY_KEY_ID: string;

    @IsString()
    RAZORPAY_KEY_SECRET: string;

    @IsString()
    RAZORPAY_WEBHOOK_SECRET: string;

    @IsString()
    S3_ENDPOINT: string;

    @IsString()
    S3_BUCKET: string;

    @IsString()
    S3_REGION: string;

    @IsString()
    AWS_ACCESS_KEY_ID: string;

    @IsString()
    AWS_SECRET_ACCESS_KEY: string;

    @Transform(({ value }) => value === 'true')
    @IsBoolean()
    S3_FORCE_PATH_STYLE: boolean;

    @IsUrl()
    FRONTEND_URL: string;
}

export function validate(config: Record<string, unknown>) {
    const validated = plainToInstance(EnvironmentVariables, config, {
        enableImplicitConversion: true,
    });

    const errors = validateSync(validated, {
        skipMissingProperties: false,
        whitelist: true,
    });

    if (errors.length) {
        throw new Error(errors.toString());
    }

    return validated;
}
