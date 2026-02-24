import { IsNumber, IsString } from 'class-validator';

export class CreateInviteDto {
  @IsString()
  description: string;

  @IsNumber()
  userId: number;
}
