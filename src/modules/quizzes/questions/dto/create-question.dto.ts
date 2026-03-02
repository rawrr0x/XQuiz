import { IsNumber, IsString, Min, MinLength } from 'class-validator';

export class CreateQuestionDto {
  @IsString()
  @MinLength(1)
  title: string;

  @IsNumber()
  @Min(1)
  maxAnswersCount: number;
}
