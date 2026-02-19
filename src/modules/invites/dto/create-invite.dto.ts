import { IsNumber, IsString } from 'class-validator';

export class CreateInviteDto {
  @IsString()
  description: string;

  @IsString()
  email: string;

  @IsNumber()
  companyId: number;
}
