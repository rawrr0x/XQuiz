import { Inject, Injectable } from '@nestjs/common';
import { QuizAttemptRepository } from './quiz-attempt.repository';
import { CreateQuizAttemptDto } from './dto/create-quiz-attempt.dto';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import { CachedQuizAttempt } from 'src/common/interfaces/cached-quiz-attempt.interface';

@Injectable()
export class QuizAttemptsService {
  constructor(
    private readonly quizAttemptRepository: QuizAttemptRepository,
    @Inject(CACHE_MANAGER)
    private readonly cache: Cache,
  ) {}

  async findAllUserAttemptsToExport(userId: number) {
    const cacheKey = `user:${userId}:quiz_attempts`;

    const cachedAttempts = await this.cache.get<CachedQuizAttempt[]>(cacheKey);
    if (!cachedAttempts || cachedAttempts.length === 0) {
      const attempts =
        await this.quizAttemptRepository.findAllUserAttemptsToExport(userId);
      return attempts;
    }
    return cachedAttempts;
  }

  async findAllCompanyAttemptsToExport(companyId: number) {
    const cacheKey = `company:${companyId}:quiz_attempts`;

    const cachedAttempts = await this.cache.get<CachedQuizAttempt[]>(cacheKey);
    if (!cachedAttempts || cachedAttempts.length === 0) {
      const attempts =
        await this.quizAttemptRepository.findAllCompanyAttemptsToExport(
          companyId,
        );
      return attempts;
    }

    return cachedAttempts;
  }

  async findAllQuizAttemptsToExport(quizId: number) {
    const cacheKey = `quiz:${quizId}:quiz_attempts`;

    const cachedAttempts = await this.cache.get<CachedQuizAttempt[]>(cacheKey);
    if (!cachedAttempts || cachedAttempts.length === 0) {
      const attempts =
        await this.quizAttemptRepository.findAllQuizAttemptsToExport(quizId);
      return attempts;
    }
    return cachedAttempts;
  }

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
