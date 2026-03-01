import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuizAttempt } from './quiz-attempt.entity';
import { QuizAttemptRepository } from './quiz-attempt.repository';
import { QuizAttemptsService } from './quiz-attempts.service';

@Module({
  imports: [TypeOrmModule.forFeature([QuizAttempt])],
  providers: [QuizAttemptRepository, QuizAttemptsService],
  exports: [QuizAttemptsService],
})
export class QuizAttemptsModule {}
