import { IsBoolean, IsString, MinLength } from 'class-validator';

export class CreateCompanyDto {
  @IsString()
  @MinLength(1, { message: 'Company name length should be more than 1' })
  readonly name: string;

  @IsString()
  readonly description: string;

  @IsBoolean()
  readonly visible: boolean;
}
