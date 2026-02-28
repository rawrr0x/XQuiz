import { Module } from '@nestjs/common';
import { QuizRepository } from './quiz.repository';
import { QuizzesService } from './quizzes.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Quiz } from './quiz.entity';
import { QuestionsModule } from './questions/questions.module';
import { AnswersModule } from './answers/answers.module';
import { QuizAttempt } from './quiz-attempts/quiz-attempt.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Quiz, QuizAttempt]),
    QuestionsModule,
    AnswersModule,
  ],
  providers: [QuizRepository, QuizzesService],
  exports: [QuizzesService],
})
export class QuizzesModule {}
