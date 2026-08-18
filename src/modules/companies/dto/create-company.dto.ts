import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsString, MinLength } from 'class-validator';

export class CreateCompanyDto {
  @ApiProperty({ description: 'Name of company' })
  @IsString()
  @MinLength(1, { message: 'Company name length should be more than 1' })
  readonly name: string;

  @ApiProperty({ description: 'Description of company' })
  @IsString()
  readonly description: string;

  @ApiProperty({ description: 'Is company visible' })
  @IsBoolean()
  readonly visible: boolean;
}
