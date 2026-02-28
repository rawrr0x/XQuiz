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

@Module({
  imports: [
    TypeOrmModule.forFeature([Quiz, QuizAttempt]),
    QuestionsModule,
    AnswersModule,
    forwardRef(() => CompaniesModule),
    forwardRef(() => UsersModule),
    forwardRef(() => CompanyMembersModule),
  ],
  controllers: [QuizzesController],
  providers: [QuizRepository, QuizzesService],
  exports: [QuizzesService],
})
export class QuizzesModule {}
