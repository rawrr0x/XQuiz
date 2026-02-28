import { Injectable } from '@nestjs/common';
import { AnswerRepository } from './answer.repository';
import { CreateAnswerDto } from './dto/create-answer.dto';

@Injectable()
export class AnswersService {
  constructor(private readonly answerRepository: AnswerRepository) {}

  async create(questionId: number, dto: CreateAnswerDto) {
    return this.answerRepository.create(questionId, dto);
  }
}
