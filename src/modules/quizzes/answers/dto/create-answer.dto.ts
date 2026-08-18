import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, MinLength } from 'class-validator';
import { AnswerType } from '../../../../common/enums/answer-type.enum';

export class CreateAnswerDto {
  @ApiProperty({ description: 'Title for answer' })
  @IsString()
  @MinLength(1)
  title: string;

  @ApiProperty({ description: 'Type of answer ( CORRECT/INCORRECT )' })
  @IsEnum(AnswerType)
  type: AnswerType;
}
