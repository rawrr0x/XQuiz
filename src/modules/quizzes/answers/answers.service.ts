import { Injectable } from '@nestjs/common';
import { AnswerRepository } from './answer.repository';
import { CreateAnswerDto } from './dto/create-answer.dto';

@Injectable()
export class AnswersService {
  constructor(private readonly answerRepository: AnswerRepository) {}

  async findCorrectAnswer(answerId: number, questionId: number) {
    return this.answerRepository.findCorrectAnswer(answerId, questionId);
  }

  async create(questionId: number, dto: CreateAnswerDto) {
    return this.answerRepository.create(questionId, dto);
  }
}
