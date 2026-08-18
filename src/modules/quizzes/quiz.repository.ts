import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../common/base.repository';
import { Quiz } from './quiz.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { PaginationDto } from '../../common/utils/pagination/pagination.dto';
import { Pagination } from '../../common/utils/pagination/pagination.util';
import { UpdateQuizRequestDto } from './dto/update-quiz-request.dto';

@Injectable()
export class QuizRepository extends BaseRepository<Quiz> {
  constructor(@InjectRepository(Quiz) quizRepository: Repository<Quiz>) {
    super(quizRepository);
  }

  async findCompanyQuizzes(companyId: number, paginationDto: PaginationDto) {
    const pagination = new Pagination<Quiz>(paginationDto);
    const [data, total] = await this.repository.findAndCount({
      where: { companyId },
      take: Number(pagination.limit),
      skip: Number(pagination.offset()),
    });

    return pagination.result(total, data);
  }

  async findFullQuiz(id: number) {
    const quiz = await this.repository.findOne({
      where: { id },
      relations: ['questions', 'questions.answers'],
    });
    return quiz;
  }

  async findUserQuizzesByPeriod(
    userId: number,
    dateStart: Date,
    dateEnd: Date,
  ) {
    const quizzes = await this.repository.find({
      where: {
        attempts: {
          member: { userId },
          createdAt: Between(dateStart, dateEnd),
        },
      },
      relations: ['attempts', 'attempts.member'],
    });

    return quizzes;
  }

  async findMemberQuizzesByPeriod(
    memberId: number,
    dateStart: Date,
    dateEnd: Date,
  ) {
    const quizzes = await this.repository.find({
      where: {
        attempts: {
          memberId,
          createdAt: Between(dateStart, dateEnd),
        },
      },
      relations: ['attempts'],
    });

    return quizzes;
  }

  async findUserQuizzes(userId: number, limit: number, offset: number) {
    const [data, total] = await this.repository.findAndCount({
      where: {
        attempts: {
          member: { userId },
        },
      },
      relations: ['attempts', 'attempts.member'],
      take: limit,
      skip: offset,
    });

    return {
      data,
      total,
    };
  }

  async create(companyId: number, dto: CreateQuizDto) {
    const quiz = this.repository.create({ companyId, ...dto });
    return this.repository.save(quiz);
  }

  async update(id: number, dto: UpdateQuizRequestDto) {
    const quiz = await this.repository.update(id, dto);
    return this.findOneById(id);
  }
}
