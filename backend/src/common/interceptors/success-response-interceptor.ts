import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { Request } from 'express';

export interface SuccessResponse<T> {
    success: true;
    data: T;
    meta: {
        requestId: string;
        timestamp: string;
    };
}

@Injectable()
export class ResponseEnvelopeInterceptor implements NestInterceptor {
    intercept(
        context: ExecutionContext,
        next: CallHandler,
    ): Observable<unknown> {
        const request = context.switchToHttp().getRequest<Request>();
        const requestId =
            (request.headers['x-request-id'] as string) ?? 'unknown';

        return next.handle().pipe(
            map((data: unknown) => ({
                success: true,
                data,
                meta: {
                    requestId,
                    timestamp: new Date().toISOString(),
                },
            })),
        );
    }
}
