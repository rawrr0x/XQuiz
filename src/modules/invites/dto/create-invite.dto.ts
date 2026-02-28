import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';

export class CreateInviteDto {
  @ApiProperty({ description: 'Description for invite' })
  @IsString()
  description: string;

  @ApiProperty({ description: 'User ID' })
  @IsNumber()
  userId: number;
}
