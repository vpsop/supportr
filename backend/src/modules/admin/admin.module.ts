import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { CreatorsModule } from '../creators/creators.module';
import { UsersModule } from '../users/users.module';
import { PaymentsModule } from '../payments/payments.module';
import { AuditModule } from '../audit/audit.module';

@Module({
    imports: [CreatorsModule, UsersModule, PaymentsModule, AuditModule],
    controllers: [AdminController],
    providers: [AdminService],
})
export class AdminModule {}
