import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../common/base.repository';
import { QuizAttempt } from './quiz-attempt.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateQuizAttemptDto } from './dto/create-quiz-attempt.dto';
import { UpdateQuizAttemptDto } from './dto/update-quiz-attempt.dto';

@Injectable()
export class QuizAttemptRepository extends BaseRepository<QuizAttempt> {
  constructor(
    @InjectRepository(QuizAttempt)
    quizAttemptRepository: Repository<QuizAttempt>,
  ) {
    super(quizAttemptRepository);
  }

  async findQuizAttempt(memberId: number, quizId: number) {
    const quizAttempt = await this.repository.findOne({
      where: [{ memberId }, { quizId }],
    });
    return quizAttempt;
  }

  async create(dto: CreateQuizAttemptDto) {
    const quizAttempt = this.repository.create(dto);
    return this.repository.save(quizAttempt);
  }

  async update(quizAttemptId: number, dto: UpdateQuizAttemptDto) {
    await this.repository.update(quizAttemptId, dto);
    return this.findOneById(quizAttemptId);
  }
}
