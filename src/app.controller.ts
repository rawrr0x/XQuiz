import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiTags } from '@nestjs/swagger';
import { GeneralResponce } from './common/interfaces/generalResponse';

@ApiTags('healthcheck')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  async healthCheck(): Promise<GeneralResponce<string>> {
    return await this.appService.healthCheck();
  }
}
