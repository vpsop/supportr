import {
    Injectable,
    ConflictException,
    UnauthorizedException,
    BadRequestException,
    Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { UsersRepository } from '../users/users.repository';
import { CreatorsRepository } from '../creators/creators.repository';
import { MailService } from '../mail/mail.service';
import { AuditService } from '../audit/audit.service';
import { Role } from '../../common/constants/roles.enum';
import { type JwtPayload } from '../../common/types/jwt-payload.type';
import { RegisterCreatorDto } from './dto/register-creator.dto';
import { RegisterSupporterDto } from './dto/register-supporter.dto';
import { LoginDto } from './dto/login.dto';
import { UserDocument } from '../users/schemas/user.schema';
import { EnvService } from 'src/config/env.service';

// Todo: Movwe to configuration
const BCRYPT_ROUNDS = 12;
const TOKEN_EXPIRY_HOURS = 24;

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);

    constructor(
        private readonly usersRepository: UsersRepository,
        private readonly creatorsRepository: CreatorsRepository,
        private readonly jwtService: JwtService,
        private readonly envService: EnvService,
        private readonly mailService: MailService,
        private readonly auditService: AuditService,
    ) {}

    async registerCreator(dto: RegisterCreatorDto, ip?: string) {
        const existingEmail = await this.usersRepository.findByEmail(dto.email);
        if (existingEmail) {
            throw new ConflictException(
                'An account with this email already exists',
            );
        }

        const existingUsername = await this.creatorsRepository.findByUsername(
            dto.username,
        );
        if (existingUsername) {
            throw new ConflictException('This username is already taken');
        }

        const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
        const verificationToken = uuidv4();
        const verificationExpiry = new Date(
            Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000,
        );

        const user = await this.usersRepository.create({
            email: dto.email,
            passwordHash,
            role: Role.Creator,
            emailVerificationToken: verificationToken,
            emailVerificationTokenExpiry: verificationExpiry,
        });

        // Create creator profile
        await this.creatorsRepository.create({
            userId: user._id,
            username: dto.username,
            name: dto.name,
        });

        // Send emails (Todo: will be replacing it with  background jobs)
        void this.mailService
            .sendEmailVerification(dto.email, dto.name, verificationToken)
            .catch((err) =>
                this.logger.error('Failed to send verification email', err),
            );

        void this.mailService
            .sendWelcome(dto.email, dto.name)
            .catch((err) =>
                this.logger.error('Failed to send welcome email', err),
            );

        await this.auditService.log({
            actorId: (user._id as { toString(): string }).toString(),
            action: 'user.registered',
            entity: 'User',
            entityId: (user._id as { toString(): string }).toString(),
            meta: { role: Role.Creator },
            ip,
        });

        const token = this.signToken(user);
        return { accessToken: token, user: this.sanitizeUser(user) };
    }

    async registerSupporter(dto: RegisterSupporterDto, ip?: string) {
        const existingEmail = await this.usersRepository.findByEmail(dto.email);
        if (existingEmail) {
            throw new ConflictException(
                'An account with this email already exists',
            );
        }

        const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
        const verificationToken = uuidv4();
        const verificationExpiry = new Date(
            Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000,
        );

        const user = await this.usersRepository.create({
            email: dto.email,
            passwordHash,
            role: Role.Supporter,
            emailVerificationToken: verificationToken,
            emailVerificationTokenExpiry: verificationExpiry,
        });

        void this.mailService
            .sendWelcome(dto.email, dto.name)
            .catch((err) =>
                this.logger.error('Failed to send welcome email', err),
            );

        await this.auditService.log({
            actorId: (user._id as { toString(): string }).toString(),
            action: 'user.registered',
            entity: 'User',
            entityId: (user._id as { toString(): string }).toString(),
            meta: { role: Role.Supporter },
            ip,
        });

        const token = this.signToken(user);
        return { accessToken: token, user: this.sanitizeUser(user) };
    }

    async login(dto: LoginDto, ip?: string) {
        const user = await this.usersRepository.findByEmailWithPassword(
            dto.email,
        );

        if (!user) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const isPasswordValid = await bcrypt.compare(
            dto.password,
            user.passwordHash,
        );
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid email or password');
        }

        await this.auditService.log({
            actorId: (user._id as { toString(): string }).toString(),
            action: 'user.login',
            entity: 'User',
            entityId: (user._id as { toString(): string }).toString(),
            meta: { role: user.role },
            ip,
        });

        const token = this.signToken(user);
        return { accessToken: token, user: this.sanitizeUser(user) };
    }

    async verifyEmail(token: string) {
        const user = await this.usersRepository.findByVerificationToken(token);
        if (!user) {
            throw new BadRequestException(
                'Invalid or expired verification token',
            );
        }

        await this.usersRepository.updateById(
            (user._id as { toString(): string }).toString(),
            {
                isEmailVerified: true,
                emailVerificationToken: null,
                emailVerificationTokenExpiry: null,
            },
        );

        return { message: 'Email verified successfully' };
    }

    async forgotPassword(email: string) {
        const user = await this.usersRepository.findByEmail(email);

        // Always return success to prevent email enumeration
        if (!user) {
            return {
                message:
                    'If that email is registered, a reset link has been sent',
            };
        }

        const resetToken = uuidv4();
        const resetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        await this.usersRepository.updateById(
            (user._id as { toString(): string }).toString(),
            {
                passwordResetToken: resetToken,
                passwordResetTokenExpiry: resetExpiry,
            },
        );

        void this.mailService
            .sendPasswordReset(email, user.email, resetToken)
            .catch((err) =>
                this.logger.error('Failed to send password reset email', err),
            );

        return {
            message: 'If that email is registered, a reset link has been sent',
        };
    }

    async resetPassword(token: string, newPassword: string) {
        const user = await this.usersRepository.findByResetToken(token);
        if (!user) {
            throw new BadRequestException('Invalid or expired reset token');
        }

        const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

        await this.usersRepository.updateById(
            (user._id as { toString(): string }).toString(),
            {
                passwordHash,
                passwordResetToken: null,
                passwordResetTokenExpiry: null,
            },
        );

        return { message: 'Password reset successfully' };
    }

    private signToken(user: UserDocument): string {
        const payload: JwtPayload = {
            sub: user._id.toString(),
            email: user.email,
            role: user.role,
        };

        return this.jwtService.sign(payload, {
            secret: this.envService.jwtSecret,
            expiresIn: this.envService.jwtExpiresIn,
        });
    }

    private sanitizeUser(user: UserDocument) {
        return {
            id: user._id.toString(),
            email: user.email,
            role: user.role,
            isEmailVerified: user.isEmailVerified,
            createdAt: user.createdAt,
        };
    }
}
