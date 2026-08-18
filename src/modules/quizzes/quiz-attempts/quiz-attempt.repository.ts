import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../common/base.repository';
import { QuizAttempt } from './quiz-attempt.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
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

  async findAllUserAttemptsToExport(userId: number) {
    const attempts = await this.repository.find({
      where: { member: { userId } },
      relations: ['member'],
    });

    return attempts;
  }

  async findAllCompanyAttemptsToExport(companyId: number) {
    const attempts = await this.repository.find({
      where: { quiz: { companyId } },
    });

    return attempts;
  }

  async findAllQuizAttemptsToExport(quizId: number) {
    const attempts = await this.repository.find({
      where: { quizId },
    });

    return attempts;
  }

  async findQuizAttempts(
    memberId: number,
    quizId: number,
    dateStart: Date,
    dateEnd: Date,
  ) {
    const quizAttempt = await this.repository.find({
      where: {
        memberId,
        quizId,
        updatedAt: Between(dateStart, dateEnd),
      },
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
