import {
  ArrayMinSize,
  IsArray,
  IsNumber,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { CreateAnswerDto } from '../../answers/dto/create-answer.dto';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateQuestionRequestDto {
  @ApiProperty({ description: 'Title for question' })
  @IsString()
  @MinLength(1)
  title: string;

  @ApiProperty({
    description: 'Array of answers for question',
    type: CreateAnswerDto,
  })
  @IsArray()
  @ArrayMinSize(2)
  @ValidateNested({ each: true })
  @Type(() => CreateAnswerDto)
  answers: CreateAnswerDto[];

  @ApiProperty({ description: 'Max amount of right answers' })
  @IsNumber()
  @Min(1)
  maxAnswersCount: number;
}
