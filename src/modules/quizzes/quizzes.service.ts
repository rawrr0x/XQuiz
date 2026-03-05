import {
  ConflictException,
  Inject,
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
import { UsersService } from '../users/users.service';
import { CompaniesService } from '../companies/companies.service';
import { CompanyMembersService } from '../company-members/company-members.service';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { QuizAttemptsService } from './quiz-attempts/quiz-attempts.service';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';

@Injectable()
export class QuizzesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly quizRepository: QuizRepository,
    private readonly questionsService: QuestionsService,
    private readonly answersService: AnswersService,
    private readonly usersService: UsersService,
    private readonly companiesService: CompaniesService,
    private readonly companyMembersService: CompanyMembersService,
    private readonly quizAttemptsService: QuizAttemptsService,
    @Inject(CACHE_MANAGER)
    private readonly cache: Cache,
  ) {}

  async findCompanyQuizzes(companyId: number, paginationDto: PaginationDto) {
    return this.quizRepository.findCompanyQuizzes(companyId, paginationDto);
  }

  async startQuiz(userId: number, companyId: number, quizId: number) {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const company = await this.companiesService.findOneById(companyId, user.id);

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    const existingUser = await this.companyMembersService.findCompanyMember(
      company.id,
      user.id,
    );

    if (!existingUser) {
      if (user.id !== company.ownerId) {
        throw new NotFoundException(
          `User is not a member in company with ID:${company.id}`,
        );
      }
    }

    const cacheKey = `quiz:${quizId}`;

    let quiz = await this.cache.get<Quiz | null>(cacheKey);

    if (!quiz) {
      quiz = await this.quizRepository.findFullQuiz(quizId);
    }

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    await this.cache.set(cacheKey, quiz);

    if (existingUser) {
      const dateStart = new Date();
      dateStart.setHours(0, 0, 0, 0);

      const dateEnd = new Date();
      dateEnd.setHours(23, 59, 59, 999);

      const quizAttempts = await this.quizAttemptsService.findQuizAttempts(
        existingUser.id,
        quiz.id,
        dateStart,
        dateEnd,
      );

      if (quizAttempts.length > 0) {
        if (quizAttempts.length >= quiz.completionFrequency) {
          throw new ConflictException(
            'You have used up your attempts for this quiz',
          );
        }
      }
    }
    return quiz;
  }

  async submitQuiz(userId: number, dto: SubmitQuizDto) {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const quiz = await this.quizRepository.findFullQuiz(dto.quizId);

    if (!quiz || quiz.id !== dto.quizId) {
      throw new NotFoundException('Quiz not found');
    }

    const member = await this.companyMembersService.findCompanyMember(
      quiz.companyId,
      user.id,
    );

    if (!member) {
      throw new NotFoundException('User is not member of company');
    }

    const questions = quiz.questions;
    const submitQuestions = dto.questions;
    let rightQuestions = 0;

    for (let i = 0; i < questions.length; i++) {
      if (questions[i].maxAnswersCount !== submitQuestions[i].answers.length) {
        throw new ConflictException(
          `For question with ID:${questions[i].id} are available only ${questions[i].maxAnswersCount} answers`,
        );
      }

      let rightAnswers = 0;

      for (let y = 0; y < questions[i].maxAnswersCount; y++) {
        const correctAnswer = await this.answersService.findCorrectAnswer(
          submitQuestions[i].answers[y].answerId,
          submitQuestions[i].questionId,
        );

        if (correctAnswer) rightAnswers += 1;
      }

      if (rightAnswers === questions[i].maxAnswersCount) rightQuestions += 1;
    }

    const score = rightQuestions / quiz.questions.length;

    const quizAttempt = await this.quizAttemptsService.create({
      memberId: member.id,
      quizId: quiz.id,
      answersCount: questions.length,
      rightAnswersCount: rightQuestions,
      score,
    });

    const updatedMemberScore =
      await this.companyMembersService.updateMemberAverageScore(
        member.id,
        quizAttempt.answersCount,
        quizAttempt.rightAnswersCount,
      );

    const updatedUserOverallScore =
      await this.usersService.updateUserOverallScore(
        user.id,
        quizAttempt.answersCount,
        quizAttempt.rightAnswersCount,
      );

    const cacheKey = `quiz_attempt:quiz:${quiz.id}:user:${userId}:completedAt:${quizAttempt.createdAt.toISOString()}`;

    await this.cache.set(cacheKey, quizAttempt);

    return quizAttempt;
  }

  async create(companyId: number, dto: CreateQuizRequestDto) {
    return this.dataSource.transaction(async (manager) => {
      const { title, description, completionFrequency } = dto;
      const quiz = await this.quizRepository.create(companyId, {
        title,
        description,
        completionFrequency,
      });

      if (!quiz) {
        throw new ConflictException('error with quiz creating');
      }

      for (const question of dto.questions) {
        if (question.answers.length <= question.maxAnswersCount) {
          throw new ConflictException(
            `Question must have minimum ${question.maxAnswersCount + 1} answers`,
          );
        }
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

      const createdQuiz = await manager.findOne(Quiz, {
        where: { id: quiz.id },
        relations: ['questions', 'questions.answers'],
      });

      await this.cache.set(`quiz:${createdQuiz?.id}`, createdQuiz);

      return createdQuiz;
    });
  }

  async update(id: number, dto: UpdateQuizRequestDto) {
    const cacheKey = `quiz:${id}`;

    const cachedQuiz = await this.cache.get(cacheKey);
    if (cachedQuiz) {
      await this.cache.del(cacheKey);
    }

    const quiz = await this.quizRepository.findOneById(id);

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const updatedQuiz = await this.quizRepository.update(id, dto);

    await this.cache.set(cacheKey, updatedQuiz);

    return updatedQuiz;
  }

  async delete(id: number) {
    const quiz = await this.quizRepository.findOneById(id);

    const cacheKey = `quiz:${id}`;

    const cachedQuiz = await this.cache.get(cacheKey);
    if (cachedQuiz) {
      await this.cache.del(cacheKey);
    }

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    return this.quizRepository.delete(id);
  }
}
