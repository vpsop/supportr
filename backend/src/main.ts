import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
    // Bodypareser is disabled here as webhook needs raw body
    // Manually applied per route
    const app = await NestFactory.create(AppModule, {
        bodyParser: false,
    });

    await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
