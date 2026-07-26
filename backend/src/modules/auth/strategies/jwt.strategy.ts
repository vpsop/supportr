import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from '../../../common/types/jwt-payload.type';
import { EnvService } from 'src/config/env.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private readonly envService: EnvService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: envService.jwtSecret,
        });
    }

    validate(payload: JwtPayload): JwtPayload {
        return {
            iat: payload.iat,
            exp: payload.exp,
            sub: payload.sub,
            email: payload.email,
            role: payload.role,
        };
    }
}
