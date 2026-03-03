import {
  ArrayMinSize,
  IsArray,
  IsNumber,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreateQuestionRequestDto } from '../questions/dto/create-question-request.dto';
import { ApiProperty } from '@nestjs/swagger';

export class CreateQuizRequestDto {
  @ApiProperty({ description: 'Title for quiz' })
  @IsString()
  @MinLength(1)
  title: string;

  @ApiProperty({ description: 'Description for quiz' })
  @IsString()
  @MinLength(1)
  description: string;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  completionFrequency: number;

  @ApiProperty({
    description: 'Array of questions for quiz',
    type: CreateQuestionRequestDto,
  })
  @IsArray()
  @ArrayMinSize(2)
  @ValidateNested({ each: true })
  @Type(() => CreateQuestionRequestDto)
  questions: CreateQuestionRequestDto[];
}
