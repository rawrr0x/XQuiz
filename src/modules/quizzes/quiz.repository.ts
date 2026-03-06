import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../common/base.repository';
import { Quiz } from './quiz.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { PaginationDto } from 'src/common/utils/pagination/pagination.dto';
import { Pagination } from 'src/common/utils/pagination/pagination.util';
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

  async create(companyId: number, dto: CreateQuizDto) {
    const quiz = this.repository.create({ companyId, ...dto });
    return this.repository.save(quiz);
  }

  async update(id: number, dto: UpdateQuizRequestDto) {
    const quiz = await this.repository.update(id, dto);
    return this.findOneById(id);
  }
}
