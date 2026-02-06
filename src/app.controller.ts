import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiTags } from '@nestjs/swagger';
import { HealthCheckResponse } from './common/interfaces/healthCheckResponce';

@ApiTags('healthcheck')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  async healthCheck(): Promise<HealthCheckResponse> {
    return await this.appService.healthCheck();
  }
}
