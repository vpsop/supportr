import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    Logger,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { Request, Response } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
    private readonly logger = new Logger('HTTP');

    intercept(
        context: ExecutionContext,
        next: CallHandler,
    ): Observable<unknown> {
        const request = context.switchToHttp().getRequest<Request>();
        const response = context.switchToHttp().getResponse<Response>();
        const { method, url } = request;
        const requestId = request.headers['x-request-id'] as string; // we set this in request-id middleware
        const start = Date.now();

        this.logger.log(`-->  ${method} ${url} [${requestId}]`);

        return next.handle().pipe(
            tap(() => {
                const duration = Date.now() - start;
                this.logger.log(
                    `<-- ${method} ${url} ${response.statusCode} [${requestId}] ${duration}ms`,
                );
            }),
        );
    }
}
