import { Injectable } from '@nestjs/common';

/**
 * Abstract storage service interface.
 * Swap implementations by providing a different class in StorageModule.
 */
@Injectable()
export abstract class StorageService {
    abstract upload(file: Express.Multer.File, key: string): Promise<string>;
    abstract getPresignedUrl(key: string, expiresIn?: number): Promise<string>;
    abstract delete(key: string): Promise<void>;
}
