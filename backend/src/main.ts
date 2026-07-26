import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import helmet from 'helmet';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';
import { EnvService } from './config/env.service';
import { GlobalExceptionFilter } from './common/filters/gloabl-exception-filter';
import { LoggingInterceptor } from './common/interceptors/logging-interceptor';
import { ResponseEnvelopeInterceptor } from './common/interceptors/success-response-interceptor';

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        rawBody: true, // Webhook needs raw body
    });

    const envService = app.get(EnvService);
    const corsOrigin = envService.frontendUrl;

    app.use(helmet());

    // CORS: only frontend URL
    app.enableCors({
        origin: corsOrigin,
        methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
        credentials: true,
    });

    // Request ID injection
    const requestIdMiddleware = new RequestIdMiddleware();
    app.use(requestIdMiddleware.use.bind(requestIdMiddleware));

    // Versioning
    app.enableVersioning({
        type: VersioningType.URI,
        defaultVersion: '1',
    });
    app.setGlobalPrefix('api');

    // Validation
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            transformOptions: { enableImplicitConversion: true },
        }),
    );

    // Global filters and interceptors
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalInterceptors(
        new LoggingInterceptor(),
        new ResponseEnvelopeInterceptor(),
    );

    const port = envService.port;
    await app.listen(port);

    console.log(`🚀 Supportr API running on http://localhost:${port}`);
}

void bootstrap();
