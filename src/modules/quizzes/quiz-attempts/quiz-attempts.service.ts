import { Injectable } from '@nestjs/common';
import { QuizAttemptRepository } from './quiz-attempt.repository';
import { CreateQuizAttemptDto } from './dto/create-quiz-attempt.dto';

@Injectable()
export class QuizAttemptsService {
  constructor(private readonly quizAttemptRepository: QuizAttemptRepository) {}

  async create(dto: CreateQuizAttemptDto) {
    return this.quizAttemptRepository.create(dto);
  }
}
