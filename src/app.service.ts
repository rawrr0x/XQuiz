import { HttpStatus, Injectable } from '@nestjs/common';
import { HealthCheckResponse } from './common/interfaces/healthCheckResponce';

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
