import { HttpStatus, Injectable } from '@nestjs/common';

export interface HealthCheckResponse {
  status_code: HttpStatus;
  detail: string;
  result: string;
}

@Injectable()
export class AppService {
  async healthCheck(): Promise<HealthCheckResponse> {
    return {
      status_code: HttpStatus.OK,
      detail: 'ok',
      result: 'working',
    };
  }
}
