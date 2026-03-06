import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class SubmitAnswerDto {
  @ApiProperty()
  @IsNumber()
  answerId: number;
}
