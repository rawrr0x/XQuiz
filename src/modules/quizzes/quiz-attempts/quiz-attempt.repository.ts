import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../common/base.repository';
import { QuizAttempt } from './quiz-attempt.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class QuizAttemptRepository extends BaseRepository<QuizAttempt> {
  constructor(
    @InjectRepository(QuizAttempt)
    quizAttemptRepository: Repository<QuizAttempt>,
  ) {
    super(quizAttemptRepository);
  }
}
