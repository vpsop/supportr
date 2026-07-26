import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ErrorResponse {
    success: false;
    error: {
        code: string;
        message: string;
        details?: unknown;
    };
    meta: {
        requestId: string;
        timestamp: string;
        path: string;
    };
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(GlobalExceptionFilter.name);

    catch(exception: unknown, host: ArgumentsHost): void {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();
        const requestId =
            (request.headers['x-request-id'] as string) ?? 'unknown';

        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let code = 'INTERNAL_SERVER_ERROR';
        let message = 'An unexpected error occurred';
        let details: unknown = undefined;

        if (exception instanceof HttpException) {
            status = exception.getStatus();
            const exceptionResponse = exception.getResponse();

            if (
                typeof exceptionResponse === 'object' &&
                exceptionResponse !== null
            ) {
                const resp = exceptionResponse as Record<string, unknown>;
                message = (resp['message'] as string) ?? exception.message;
                details = Array.isArray(resp['message'])
                    ? resp['message']
                    : undefined;
                code = this.httpStatusToCode(status);
            } else {
                message = exceptionResponse;
                code = this.httpStatusToCode(status);
            }
        } else {
            this.logger.error('Unhandled exception', {
                error:
                    exception instanceof Error
                        ? exception.message
                        : String(exception),
                stack: exception instanceof Error ? exception.stack : undefined,
                requestId,
                path: request.url,
            });
        }

        const errorResponse: ErrorResponse = {
            success: false,
            error: { code, message, details },
            meta: {
                requestId,
                timestamp: new Date().toISOString(),
                path: request.url,
            },
        };

        response.status(status).json(errorResponse);
    }

    private httpStatusToCode(status: number): string {
        const map: Record<number, string> = {
            400: 'BAD_REQUEST',
            401: 'UNAUTHORIZED',
            403: 'FORBIDDEN',
            404: 'NOT_FOUND',
            409: 'CONFLICT',
            422: 'UNPROCESSABLE_ENTITY',
            429: 'TOO_MANY_REQUESTS',
            500: 'INTERNAL_SERVER_ERROR',
        };
        return map[status] ?? 'ERROR';
    }
}
