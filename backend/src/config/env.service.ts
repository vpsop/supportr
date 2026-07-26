import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { EnvironmentVariables, NodeEnv } from './env.validation';
import ms from 'ms';

@Injectable()
export class EnvService {
    constructor(
        private readonly config: ConfigService<EnvironmentVariables, true>,
    ) {}

    get nodeEnv(): NodeEnv {
        return this.config.get('NODE_ENV', { infer: true });
    }

    get isDevelopment(): boolean {
        return this.nodeEnv === NodeEnv.Development;
    }

    get isProduction(): boolean {
        return this.nodeEnv === NodeEnv.Production;
    }

    get port(): number {
        return this.config.get('PORT', { infer: true });
    }

    get mongodbDatabaseUri(): string {
        return this.config.get('MONGODB_DATABASE_URI', {
            infer: true,
        });
    }

    get jwtSecret(): string {
        return this.config.get('JWT_SECRET', { infer: true });
    }

    get jwtExpiresIn(): ms.StringValue {
        return this.config.get('JWT_EXPIRES_IN', {
            infer: true,
        });
    }

    get mailgunApiKey(): string {
        return this.config.get('MAILGUN_API_KEY', {
            infer: true,
        });
    }

    get mailgunDomain(): string {
        return this.config.get('MAILGUN_DOMAIN', {
            infer: true,
        });
    }

    get mailFrom(): string {
        return this.config.get('MAIL_FROM', {
            infer: true,
        });
    }

    get mailFromName(): string {
        return this.config.get('MAIL_FROM_NAME', {
            infer: true,
        });
    }

    get razorpayKeyId(): string {
        return this.config.get('RAZORPAY_KEY_ID', {
            infer: true,
        });
    }

    get razorpayKeySecret(): string {
        return this.config.get('RAZORPAY_KEY_SECRET', {
            infer: true,
        });
    }

    get razorpayWebhookSecret(): string {
        return this.config.get('RAZORPAY_WEBHOOK_SECRET', {
            infer: true,
        });
    }

    get s3Endpoint(): string {
        return this.config.get('S3_ENDPOINT', {
            infer: true,
        });
    }

    get s3Bucket(): string {
        return this.config.get('S3_BUCKET', {
            infer: true,
        });
    }

    get s3Region(): string {
        return this.config.get('S3_REGION', {
            infer: true,
        });
    }

    get awsAccessKeyId(): string {
        return this.config.get('AWS_ACCESS_KEY_ID', {
            infer: true,
        });
    }

    get awsSecretAccessKey(): string {
        return this.config.get('AWS_SECRET_ACCESS_KEY', {
            infer: true,
        });
    }

    get s3ForcePathStyle(): boolean {
        return this.config.get('S3_FORCE_PATH_STYLE', {
            infer: true,
        });
    }

    get frontendUrl(): string {
        return this.config.get('FRONTEND_URL', {
            infer: true,
        });
    }
}
