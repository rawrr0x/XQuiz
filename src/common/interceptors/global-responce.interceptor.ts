import {
  CallHandler,
  ExecutionContext,
  HttpStatus,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

export interface ApiResponse<T> {
  status_code: HttpStatus;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
  detail: T;
  result: string;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<ApiResponse<T>> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<ApiResponse<T>>,
  ): Observable<{ status_code: HttpStatus; detail: T; result: string }> {
    return next.handle().pipe(
      map((detail) => {
        return {
          status_code: HttpStatus.OK,
          meta: detail?.meta,
          detail: detail.detail ?? (detail as T),
          result: 'working',
        };
      }),
    );
  }
}
