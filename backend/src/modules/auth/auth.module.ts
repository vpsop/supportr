import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { UsersModule } from '../users/users.module';
import { CreatorsModule } from '../creators/creators.module';
import { MailModule } from '../mail/mail.module';
import { AuditModule } from '../audit/audit.module';
import { EnvService } from 'src/config/env.service';

@Module({
    imports: [
        UsersModule,
        CreatorsModule,
        MailModule,
        AuditModule,
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.registerAsync({
            useFactory: (envService: EnvService) => ({
                secret: envService.jwtSecret,
                signOptions: {
                    expiresIn: envService.jwtExpiresIn,
                },
            }),
            inject: [EnvService],
        }),
    ],
    controllers: [AuthController],
    providers: [AuthService, JwtStrategy],
    exports: [AuthService, JwtModule],
})
export class AuthModule {}
