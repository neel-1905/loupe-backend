import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface NestErrorPayload {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    let rawMessage: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const payload = exceptionResponse as NestErrorPayload;
        rawMessage = payload.message ?? exception.message;
      } else if (typeof exceptionResponse === 'string') {
        rawMessage = exceptionResponse;
      } else {
        rawMessage = exception.message;
      }
    } else if (exception instanceof Error) {
      rawMessage = exception.message;
      this.logger.error(
        `Unhandled Exception: ${exception.message}`,
        exception.stack,
      );
    }

    const formattedMessage = Array.isArray(rawMessage)
      ? rawMessage.join('; ')
      : rawMessage;

    response.status(status).json({
      success: false,
      statusCode: status,
      error: HttpStatus[status] ?? 'INTERNAL_SERVER_ERROR',
      message: formattedMessage,
      details: Array.isArray(rawMessage) ? rawMessage : undefined,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
