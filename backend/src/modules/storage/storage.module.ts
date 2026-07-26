import { Module } from '@nestjs/common';
import { StorageService } from './storage.service';
import { S3CompatibleProvider } from './providers/s3-compatible.provider';

@Module({
    providers: [
        {
            provide: StorageService,
            useClass: S3CompatibleProvider,
        },
    ],
    exports: [StorageService],
})
export class StorageModule {}
