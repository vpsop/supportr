import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

// Middleware
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';

// Modules
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { CreatorsModule } from './modules/creators/creators.module';
import { TipsModule } from './modules/tips/tips.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { StorageModule } from './modules/storage/storage.module';
import { MailModule } from './modules/mail/mail.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { AdminModule } from './modules/admin/admin.module';
import { AuditModule } from './modules/audit/audit.module';
import { validate } from './config/env.validation';
import { EnvService } from './config/env.service';
import { SupportrConfigModule } from './config/config.module';

@Module({
    imports: [
        // Config
        ConfigModule.forRoot({
            isGlobal: true,
            validate,
        }),

        // Database
        MongooseModule.forRootAsync({
            imports: [SupportrConfigModule],
            useFactory: (envService: EnvService) => ({
                uri: envService.mongodbDatabaseUri,
            }),
            inject: [EnvService],
        }),

        // Rate limiting (global) Todo: Move to config
        ThrottlerModule.forRootAsync({
            useFactory: () => [
                {
                    ttl: 60000,
                    limit: 100,
                },
            ],
        }),

        // Other Modules
        UsersModule,
        AuthModule,
        CreatorsModule,
        TipsModule,
        PaymentsModule,
        StorageModule,
        MailModule,
        DashboardModule,
        AnalyticsModule,
        AdminModule,
        AuditModule,
    ],
    providers: [
        // Apply throttler globally
        {
            provide: APP_GUARD,
            useClass: ThrottlerGuard,
        },
    ],
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer.apply(RequestIdMiddleware).forRoutes('*');
    }
}
