import { Module } from '@nestjs/common';
import { QuestionRepository } from './question.repository';
import { QuestionsService } from './questions.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Question } from './question.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Question])],
  providers: [QuestionRepository, QuestionsService],
  exports: [QuestionsService],
})
export class QuestionsModule {}
