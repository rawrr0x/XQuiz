import { Controller, Get, HttpStatus } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiTags } from '@nestjs/swagger';

interface HealthCheckResponse {
  status_code: HttpStatus;
  detail: string;
  result: string;
}

@ApiTags('healthcheck')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  async healthCheck(): Promise<HealthCheckResponse> {
    return await this.appService.healthCheck();
  }
}
