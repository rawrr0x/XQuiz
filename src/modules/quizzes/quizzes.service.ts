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
import { QuizAttempt } from './quiz-attempts/quiz-attempt.entity';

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

  async checkData(userId: number, quizId: number) {
    const quiz = await this.quizRepository.findFullQuiz(quizId);

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const member = await this.companyMembersService.findCompanyMember(
      quiz.companyId,
      userId,
    );

    if (!member) {
      const company = await this.companiesService.findOneById(
        quiz.companyId,
        userId,
      );

      if (company) {
        if (userId !== company.ownerId) {
          throw new NotFoundException(
            `User is not a member in company with ID:${company.id}`,
          );
        }
      }

      throw new NotFoundException(
        `User is not a member in company with ID:${quiz.companyId}`,
      );
    }

    return {
      quiz,
      member,
    };
  }

  async startQuiz(userId: number, companyId: number, quizId: number) {
    const company = await this.companiesService.findOneById(companyId, userId);

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    const { quiz, member } = await this.checkData(userId, quizId);

    if (member) {
      const dateStart = new Date();
      dateStart.setHours(0, 0, 0, 0);

      const dateEnd = new Date();
      dateEnd.setHours(23, 59, 59, 999);

      const quizAttempts = await this.quizAttemptsService.findQuizAttempts(
        member.id,
        quiz.id,
        dateStart,
        dateEnd,
      );

      if (
        quizAttempts.length > 0 &&
        quizAttempts.length >= quiz.completionFrequency
      ) {
        throw new ConflictException(
          'You have used up your attempts for this quiz',
        );
      }
    }
    return quiz;
  }

  async submitQuiz(userId: number, dto: SubmitQuizDto) {
    const { quiz, member } = await this.checkData(userId, dto.quizId);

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

    return this.dataSource.transaction(async () => {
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
          userId,
          quizAttempt.answersCount,
          quizAttempt.rightAnswersCount,
        );

      const cacheKey = `quiz_attempt:user:${userId}:quiz:${quiz.id}:completedAt:${quizAttempt.createdAt.toISOString()}`;

      const cachedQuizAttempt = await this.cache.get<QuizAttempt>(cacheKey);
      if (cachedQuizAttempt) {
        await this.cache.del(cacheKey);
      }

      await this.cache.set(cacheKey, quizAttempt);

      return quizAttempt;
    });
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
