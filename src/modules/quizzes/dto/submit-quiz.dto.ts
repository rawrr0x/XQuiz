import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsNumber,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { SubmitQuestionDto } from '../questions/dto/submit-question.dto';

export class SubmitQuizDto {
  @IsNumber()
  quizId: number;

  @ApiProperty({
    description: 'Array of questions for quiz',
    type: SubmitQuestionDto,
  })
  @IsArray()
  @ArrayMinSize(2)
  @ValidateNested({ each: true })
  @Type(() => SubmitQuestionDto)
  questions: SubmitQuestionDto[];
}
