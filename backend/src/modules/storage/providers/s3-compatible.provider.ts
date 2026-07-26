import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
    S3Client,
    PutObjectCommand,
    DeleteObjectCommand,
    GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { StorageService } from '../storage.service';
import { EnvService } from 'src/config/env.service';

@Injectable()
export class S3CompatibleProvider extends StorageService {
    private readonly client: S3Client;
    private readonly bucket: string;
    private readonly endpoint: string;
    private readonly logger = new Logger(S3CompatibleProvider.name);

    constructor(
        private readonly configService: ConfigService,
        private readonly envService: EnvService,
    ) {
        super();
        this.bucket = envService.s3Bucket;
        this.endpoint = envService.s3Endpoint;

        this.client = new S3Client({
            endpoint: this.endpoint,
            region: envService.s3Region,
            credentials: {
                accessKeyId: envService.awsAccessKeyId,
                secretAccessKey: envService.awsSecretAccessKey,
            },
            forcePathStyle: envService.s3ForcePathStyle,
        });
    }

    async upload(file: Express.Multer.File, key: string): Promise<string> {
        const command = new PutObjectCommand({
            Bucket: this.bucket,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
            ContentLength: file.size,
        });

        await this.client.send(command);

        // Return public URL (for MinIO/R2 with public bucket)
        return `${this.endpoint}/${this.bucket}/${key}`;
    }

    async getPresignedUrl(key: string, expiresIn = 3600): Promise<string> {
        const command = new GetObjectCommand({
            Bucket: this.bucket,
            Key: key,
        });
        return getSignedUrl(this.client, command, { expiresIn });
    }

    async delete(key: string): Promise<void> {
        const command = new DeleteObjectCommand({
            Bucket: this.bucket,
            Key: key,
        });
        await this.client.send(command);
        this.logger.log(`Deleted object: ${key}`);
    }
}
