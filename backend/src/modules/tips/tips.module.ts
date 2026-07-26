import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Tip, TipSchema } from './schemas/tip.schema';
import { TipsRepository } from './tips.repository';
import { TipsService } from './tips.service';
import { TipsController } from './tips.controller';
import { UsersModule } from '../users/users.module';
import { CreatorsModule } from '../creators/creators.module';
import { AuditModule } from '../audit/audit.module';
import { PaymentsModule } from '../payments/payments.module';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: Tip.name, schema: TipSchema }]),
        UsersModule,
        CreatorsModule,
        AuditModule,
        forwardRef(() => PaymentsModule), // forwardRef -> resolve it later to break circular dependency
    ],
    controllers: [TipsController],
    providers: [TipsRepository, TipsService],
    exports: [TipsService, TipsRepository],
})
export class TipsModule {}
