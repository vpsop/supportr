import { Role } from '../constants/roles.enum';

export class JwtPayload {
    sub: string;
    email: string;
    role: Role;
    iat: number;
    exp: number;
}
