import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../common/base.repository';
import { Answer } from './answer.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateAnswerDto } from './dto/create-answer.dto';

@Injectable()
export class AnswerRepository extends BaseRepository<Answer> {
  constructor(@InjectRepository(Answer) answerRepository: Repository<Answer>) {
    super(answerRepository);
  }

  async create(questionId: number, dto: CreateAnswerDto) {
    const answer = this.repository.create({ questionId, ...dto });
    return this.repository.save(answer);
  }
}
