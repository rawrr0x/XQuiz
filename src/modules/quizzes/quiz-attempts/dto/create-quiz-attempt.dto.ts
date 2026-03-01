import { IsNumber } from 'class-validator';

export class CreateQuizAttemptDto {
  @IsNumber()
  memberId: number;

  @IsNumber()
  quizId: number;

  @IsNumber()
  answersCount: number;

  @IsNumber()
  rightAnswersCount: number;

  @IsNumber()
  score: number;
}
