import { HttpStatus, Injectable } from '@nestjs/common';
import { GeneralResponce } from './common/interfaces/generalResponse';

@Injectable()
export class AppService {
  async healthCheck(): Promise<GeneralResponce<string>> {
    return {
      status_code: HttpStatus.OK,
      detail: 'ok',
      result: 'working',
    };
  }
}
