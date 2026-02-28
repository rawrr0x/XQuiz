import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateRequestDto {
  @ApiProperty({ description: 'Description for request' })
  @IsString()
  description: string;
}
