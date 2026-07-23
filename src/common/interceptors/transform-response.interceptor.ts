import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Response } from 'express';
import { map, Observable } from 'rxjs';

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}

// Interface for service returns that include custom message or metadata
export interface ServiceResponse<T> {
  message?: string;
  meta?: Record<string, unknown>;
  data: T;
}

@Injectable()
export class TransformResponseInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    const response = context.switchToHttp().getResponse<Response>();
    const statusCode = response.statusCode ?? 200;

    return next.handle().pipe(
      map((resData: unknown): ApiResponse<T> => {
        // 1. Handle null or undefined
        if (resData === undefined || resData === null) {
          return {
            success: true,
            statusCode,
            message: 'Request successful',
            data: null as T,
          };
        }

        // Check if response is wrapped in a ServiceResponse format { message?, meta?, data }
        const isStructured =
          typeof resData === 'object' &&
          resData !== null &&
          'data' in resData &&
          !Array.isArray(resData);

        if (isStructured) {
          const structured = resData as ServiceResponse<T>;
          const payload: ApiResponse<T> = {
            success: true,
            statusCode,
            message: structured.message ?? 'Request successful',
            data: structured.data,
          };

          if (structured.meta) {
            payload.meta = structured.meta;
          }

          return payload;
        }

        // Standard unwrapped return (e.g. returning Prisma object directly)
        return {
          success: true,
          statusCode,
          message: 'Request successful',
          data: resData as T,
        };
      }),
    );
  }
}
