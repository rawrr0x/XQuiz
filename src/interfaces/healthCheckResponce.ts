import { HttpStatus } from '@nestjs/common';

export interface HealthCheckResponse {
  status_code: HttpStatus;
  detail: string;
  result: string;
}
