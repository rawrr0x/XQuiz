import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../common/base.repository';
import { Question } from './question.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateQuestionDto } from './dto/create-question.dto';

@Injectable()
export class QuestionRepository extends BaseRepository<Question> {
  constructor(
    @InjectRepository(Question) questionRepository: Repository<Question>,
  ) {
    super(questionRepository);
  }

  async create(quizId: number, dto: CreateQuestionDto) {
    const question = this.repository.create({ quizId, ...dto });
    return this.repository.save(question);
  }
}
