import { HttpStatus } from '@nestjs/common';

export interface GeneralResponce<T> {
  status_code: HttpStatus;
  detail: T;
  result: string;
}
