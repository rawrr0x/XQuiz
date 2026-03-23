import {
  ConflictException,
  forwardRef,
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
import { PaginationDto } from '../../common/utils/pagination/pagination.dto';
import { UpdateQuizRequestDto } from './dto/update-quiz-request.dto';
import { UsersService } from '../users/users.service';
import { CompaniesService } from '../companies/companies.service';
import { CompanyMembersService } from '../company-members/company-members.service';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { QuizAttemptsService } from './quiz-attempts/quiz-attempts.service';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import { CachedQuizAttempt } from '../../common/interfaces/cached-quiz-attempt.interface';
import { Period } from '../../common/enums/period.enum';
import { QuizAnalytics } from '../../common/interfaces/quiz-analytics.interface';
import { Pagination } from '../../common/utils/pagination/pagination.util';
import { LastCompletion } from '../../common/interfaces/last-completion.interface';
import { calculatePeriod } from '../../common/utils/calculate-period.util';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class QuizzesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly quizRepository: QuizRepository,
    private readonly questionsService: QuestionsService,
    private readonly answersService: AnswersService,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
    @Inject(forwardRef(() => CompaniesService))
    private readonly companiesService: CompaniesService,
    private readonly companyMembersService: CompanyMembersService,
    private readonly notificationsService: NotificationsService,
    private readonly quizAttemptsService: QuizAttemptsService,
    @Inject(CACHE_MANAGER)
    private readonly cache: Cache,
  ) {}

  calculateQuizAnalytics(quizzes: Quiz[]) {
    const quizzesAnalytics: QuizAnalytics[] = [];

    quizzes.forEach((quiz) => {
      let score = 0;
      let averageScore = 0;

      quiz.attempts.forEach((attempt) => (score += attempt.score));

      averageScore = score / quiz.attempts.length;

      const quizAnalytics: QuizAnalytics = {
        quizTitle: quiz.title,
        averageScore,
      };

      quizzesAnalytics.push(quizAnalytics);
    });

    return quizzesAnalytics;
  }

  async findCompanyQuizzes(companyId: number, paginationDto: PaginationDto) {
    return this.quizRepository.findCompanyQuizzes(companyId, paginationDto);
  }

  async findAllQuizAttemptsToExport(quizId: number) {
    return this.quizAttemptsService.findAllQuizAttemptsToExport(quizId);
  }

  async findMemberAverageScoresByPeriod(memberId: number, period: Period) {
    const { dateStart, dateEnd } = calculatePeriod(period);

    const quizzes = await this.quizRepository.findMemberQuizzesByPeriod(
      memberId,
      dateStart,
      dateEnd,
    );

    const quizzesAnalytics: QuizAnalytics[] =
      this.calculateQuizAnalytics(quizzes);

    return quizzesAnalytics;
  }

  async findUserAverageScoresByPeriod(userId: number, period: Period) {
    const { dateStart, dateEnd } = calculatePeriod(period);

    const quizzes = await this.quizRepository.findUserQuizzesByPeriod(
      userId,
      dateStart,
      dateEnd,
    );

    const quizzesAnalytics: QuizAnalytics[] =
      this.calculateQuizAnalytics(quizzes);

    return quizzesAnalytics;
  }

  async findUserLastCompletions(userId: number, paginationDto: PaginationDto) {
    const pagination = new Pagination<LastCompletion>(paginationDto);

    const paginatedQuizzes = await this.quizRepository.findUserQuizzes(
      userId,
      pagination.limit,
      pagination.offset(),
    );

    const lastCompletions: LastCompletion[] = [];

    paginatedQuizzes.data.forEach((quiz) => {
      const lastCompletion: LastCompletion = {
        quizTitle: quiz.title,
        lastScore: quiz.attempts[quiz.attempts.length - 1].score,
        completedAt: quiz.attempts[quiz.attempts.length - 1].createdAt,
      };

      lastCompletions.push(lastCompletion);
    });

    return pagination.result(paginatedQuizzes.total, lastCompletions);
  }

  async checkData(userId: number, quizId: number) {
    const quiz = await this.quizRepository.findFullQuiz(quizId);

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const company = await this.companiesService.findOneById(
      quiz.companyId,
      userId,
    );

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    const member = await this.companyMembersService.findCompanyMember(
      quiz.companyId,
      userId,
    );

    if (!member) {
      throw new ConflictException(
        `User is not member of company ${company?.id}`,
      );
    }

    return {
      quiz,
      company,
      member,
    };
  }

  async startQuiz(userId: number, companyId: number, quizId: number) {
    const { quiz, company, member } = await this.checkData(userId, quizId);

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
    const { quiz, company, member } = await this.checkData(userId, dto.quizId);

    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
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

    return this.dataSource.transaction(async () => {
      const quizAttempt = await this.quizAttemptsService.create({
        memberId: member.id,
        quizId: quiz.id,
        answersCount: questions.length,
        rightAnswersCount: rightQuestions,
        score,
      });

      await this.companyMembersService.updateMemberAverageScore(
        member.id,
        quizAttempt.answersCount,
        quizAttempt.rightAnswersCount,
      );

      await this.usersService.updateUserOverallScore(
        userId,
        quizAttempt.answersCount,
        quizAttempt.rightAnswersCount,
        quizAttempt.createdAt,
      );

      const attemptReturn: CachedQuizAttempt = {
        id: quizAttempt.id,
        userId,
        userEmail: user.email,
        quizId: quiz.id,
        quizTitle: quiz.title,
        companyId: company.id,
        companyName: company.name,
        answers: questions.length,
        rightAnswers: rightQuestions,
        score,
        completedAt: quizAttempt.createdAt,
      };

      const cacheKeyUser = `user:${userId}:quiz_attempts`;
      const cacheKeyCompany = `company:${company.id}:quiz_attempts`;
      const cacheKeyQuiz = `quiz:${quiz.id}:quiz_attempts`;

      const cachedUserAttempts =
        (await this.cache.get<CachedQuizAttempt[]>(cacheKeyUser)) || [];
      cachedUserAttempts.unshift(attemptReturn);

      const cachedCompanyAttempts =
        (await this.cache.get<CachedQuizAttempt[]>(cacheKeyCompany)) || [];
      cachedCompanyAttempts.unshift(attemptReturn);

      const cachedQuizAttempts =
        (await this.cache.get<CachedQuizAttempt[]>(cacheKeyQuiz)) || [];
      cachedQuizAttempts.unshift(attemptReturn);

      await this.cache.set(cacheKeyUser, cachedUserAttempts);
      await this.cache.set(cacheKeyCompany, cachedCompanyAttempts);
      await this.cache.set(cacheKeyQuiz, cachedQuizAttempts);

      return attemptReturn;
    });
  }

  async create(companyId: number, dto: CreateQuizRequestDto, userId: number) {
    return this.dataSource.transaction(async (manager) => {
      const company = await this.companiesService.findOneById(
        companyId,
        userId,
      );

      if (!company) {
        throw new NotFoundException('Company not found');
      }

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
          await this.answersService.create(createdQuestion.id, answer);
        }
      }

      const createdQuiz = await manager.findOne(Quiz, {
        where: { id: quiz.id },
        relations: ['questions', 'questions.answers'],
      });

      await this.notificationsService.create(
        company.ownerId,
        `${createdQuiz?.title} have been created`,
      );

      await this.notificationsService.sendNotificationToCompany(
        company.id,
        `${company.name} have new quizzes`,
      );

      return createdQuiz;
    });
  }

  async update(id: number, dto: UpdateQuizRequestDto) {
    const quiz = await this.quizRepository.findOneById(id);

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const updatedQuiz = await this.quizRepository.update(id, dto);

    return updatedQuiz;
  }

  async delete(id: number) {
    const quiz = await this.quizRepository.findOneById(id);

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    return this.quizRepository.delete(id);
  }
}
