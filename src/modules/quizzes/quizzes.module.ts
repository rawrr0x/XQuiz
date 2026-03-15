import { forwardRef, Module } from '@nestjs/common';
import { QuizRepository } from './quiz.repository';
import { QuizzesService } from './quizzes.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Quiz } from './quiz.entity';
import { QuestionsModule } from './questions/questions.module';
import { AnswersModule } from './answers/answers.module';
import { QuizAttempt } from './quiz-attempts/quiz-attempt.entity';
import { QuizzesController } from './quizzes.controller';
import { CompaniesModule } from '../companies/companies.module';
import { UsersModule } from '../users/users.module';
import { CompanyMembersModule } from '../company-members/company-members.module';
import { QuizAttemptsModule } from './quiz-attempts/quiz-attempts.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Quiz, QuizAttempt]),
    QuestionsModule,
    AnswersModule,
    forwardRef(() => CompaniesModule),
    forwardRef(() => UsersModule),
    forwardRef(() => CompanyMembersModule),
    QuizAttemptsModule,
    NotificationsModule,
  ],
  controllers: [QuizzesController],
  providers: [QuizRepository, QuizzesService],
  exports: [QuizzesService],
})
export class QuizzesModule {}
