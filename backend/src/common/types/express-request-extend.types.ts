/* eslint-disable @typescript-eslint/no-namespace */

import type { JwtPayload } from './jwt-payload.type';

declare global {
    namespace Express {
        /* eslint-disable @typescript-eslint/no-empty-object-type */
        interface User extends JwtPayload {}
    }
}

export {};
