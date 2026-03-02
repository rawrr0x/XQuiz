import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateQuizRequestDto } from './dto/create-quiz-request.dto';
import { QuizRepository } from './quiz.repository';
import { QuestionsService } from './questions/questions.service';
import { AnswersService } from './answers/answers.service';
import { Quiz } from './quiz.entity';
import { PaginationDto } from 'src/common/utils/pagination/pagination.dto';
import { UpdateQuizRequestDto } from './dto/update-quiz-request.dto';

@Injectable()
export class QuizzesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly quizRepository: QuizRepository,
    private readonly questionsService: QuestionsService,
    private readonly answersService: AnswersService,
  ) {}

  async findCompanyQuizzes(companyId: number, paginationDto: PaginationDto) {
    return this.quizRepository.findCompanyQuizzes(companyId, paginationDto);
  }

  async create(companyId: number, dto: CreateQuizRequestDto) {
    return this.dataSource.transaction(async (manager) => {
      const { title, description } = dto;
      const quiz = await this.quizRepository.create(companyId, {
        title,
        description,
      });

      if (!quiz) {
        throw new ConflictException('error with quiz creating');
      }

      for (const question of dto.questions) {
        const createdQuestion = await this.questionsService.create(quiz.id, {
          title: question.title,
          maxAnswersCount: question.maxAnswersCount,
        });
        for (const answer of question.answers) {
          const createdAnswer = await this.answersService.create(
            createdQuestion.id,
            answer,
          );
        }
      }

      return manager.findOne(Quiz, {
        where: { id: quiz.id },
        relations: ['questions', 'questions.answers'],
      });
    });
  }

  async update(id: number, dto: UpdateQuizRequestDto) {
    const quiz = await this.quizRepository.findOneById(id);

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    return this.quizRepository.update(id, dto);
  }

  async delete(id: number) {
    const quiz = await this.quizRepository.findOneById(id);

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    return this.quizRepository.delete(id);
  }
}
