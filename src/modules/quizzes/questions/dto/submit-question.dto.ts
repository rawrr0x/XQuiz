import {
  ArrayMinSize,
  IsArray,
  IsNumber,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SubmitAnswerDto } from '../../answers/dto/submit-answer.dto';
import { Type } from 'class-transformer';

export class SubmitQuestionDto {
  @ApiProperty()
  @IsNumber()
  questionId: number;

  @ApiProperty({
    description: 'Array of answers for question',
    type: SubmitAnswerDto,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SubmitAnswerDto)
  answers: SubmitAnswerDto[];

  @ApiProperty({ description: 'Max amount of right answers' })
  @IsNumber()
  @Min(1)
  maxAnswersCount: number;
}
