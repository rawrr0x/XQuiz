import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../common/base.repository';
import { Answer } from './answer.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateAnswerDto } from './dto/create-answer.dto';
import { AnswerType } from '../../../common/enums/answer-type.enum';

@Injectable()
export class AnswerRepository extends BaseRepository<Answer> {
  constructor(@InjectRepository(Answer) answerRepository: Repository<Answer>) {
    super(answerRepository);
  }

  async findCorrectAnswer(answerId: number, questionId: number) {
    const answer = await this.repository.findOne({
      where: {
        questionId,
        id: answerId,
        type: AnswerType.CORRECT,
      },
    });
    return answer;
  }

  async create(questionId: number, dto: CreateAnswerDto) {
    const answer = this.repository.create({ questionId, ...dto });
    return this.repository.save(answer);
  }
}
