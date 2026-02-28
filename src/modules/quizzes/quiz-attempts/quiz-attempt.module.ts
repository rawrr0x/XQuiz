import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuizAttempt } from './quiz-attempt.entity';

@Module({
  imports: [TypeOrmModule.forFeature([QuizAttempt])],
})
export class QuizAttemptsModule {}
