import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
    CreatorProfile,
    CreatorProfileSchema,
} from './schemas/creator-profile.schema';
import { CreatorsRepository } from './creators.repository';
import { CreatorsService } from './creators.service';
import { CreatorsController } from './creators.controller';
import { StorageModule } from '../storage/storage.module';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: CreatorProfile.name, schema: CreatorProfileSchema },
        ]),
        StorageModule,
    ],
    controllers: [CreatorsController],
    providers: [CreatorsRepository, CreatorsService],
    exports: [CreatorsService, CreatorsRepository],
})
export class CreatorsModule {}
