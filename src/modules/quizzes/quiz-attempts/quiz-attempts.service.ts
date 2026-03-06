import { Injectable } from '@nestjs/common';
import { QuizAttemptRepository } from './quiz-attempt.repository';
import { CreateQuizAttemptDto } from './dto/create-quiz-attempt.dto';

@Injectable()
export class QuizAttemptsService {
  constructor(private readonly quizAttemptRepository: QuizAttemptRepository) {}

  async findQuizAttempts(
    memberId: number,
    quizId: number,
    dateStart: Date,
    dateEnd: Date,
  ) {
    return this.quizAttemptRepository.findQuizAttempts(
      memberId,
      quizId,
      dateStart,
      dateEnd,
    );
  }

  async create(dto: CreateQuizAttemptDto) {
    return this.quizAttemptRepository.create(dto);
  }
}
