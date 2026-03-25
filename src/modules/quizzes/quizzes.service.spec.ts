import { CACHE_MANAGER, type Cache } from '@nestjs/cache-manager';
import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { mockedCompany } from '../../../test/mock-data/company';
import { mockedMember } from '../../../test/mock-data/member';
import {
  mockedQuiz,
  mockedQuizAttempt,
  quizSubmitData,
} from '../../../test/mock-data/quiz';
import { CompanyMember } from '../company-members/company-member.entity';
import { CompanyMembersService } from '../company-members/company-members.service';
import { Company } from '../companies/company.entity';
import { CompaniesService } from '../companies/companies.service';
import { NotificationsService } from '../notifications/notifications.service';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { AnswersService } from './answers/answers.service';
import { QuizAttempt } from './quiz-attempts/quiz-attempt.entity';
import { QuizAttemptsService } from './quiz-attempts/quiz-attempts.service';
import { QuestionsService } from './questions/questions.service';
import { Quiz } from './quiz.entity';
import { QuizRepository } from './quiz.repository';
import { QuizzesService } from './quizzes.service';
import { mockedCorrectAnswer } from '../../../test/mock-data/answers';
import { Answer } from './answers/answer.entity';

describe('QuizzesService', () => {
  let quizzesService: QuizzesService;
  let quizRepository: jest.Mocked<QuizRepository>;
  let answersService: jest.Mocked<AnswersService>;
  let usersService: jest.Mocked<UsersService>;
  let companiesService: jest.Mocked<CompaniesService>;
  let companyMembersService: jest.Mocked<CompanyMembersService>;
  let quizAttemptsService: jest.Mocked<QuizAttemptsService>;
  let cache: jest.Mocked<Cache>;

  const mockedUser = mockedMember as unknown as User;

  const transaction = jest.fn(
    async <T>(callback: () => Promise<T> | T): Promise<T> => callback(),
  );

  beforeEach(async () => {
    const mockedQuizRepository = {
      findFullQuiz: jest.fn(),
      findOneById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockedQuestionsService = {
      create: jest.fn(),
    };

    const mockedAnswersService = {
      findCorrectAnswer: jest.fn(),
      create: jest.fn(),
    };

    const mockedUsersService = {
      findById: jest.fn(),
      updateUserOverallScore: jest.fn(),
    };

    const mockedCompaniesService = {
      findOneById: jest.fn(),
    };

    const mockedCompanyMembersService = {
      findCompanyMember: jest.fn(),
      updateMemberAverageScore: jest.fn(),
    };

    const mockedNotificationsService = {
      create: jest.fn(),
      sendNotificationToCompany: jest.fn(),
    };

    const mockedQuizAttemptsService = {
      findQuizAttempts: jest.fn(),
      create: jest.fn(),
    };

    const mockedDataSource = {
      transaction,
    };

    const mockedCache: jest.Mocked<Cache> = {
      get: jest.fn(),
      set: jest.fn(),
    } as unknown as jest.Mocked<Cache>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuizzesService,
        {
          provide: QuizRepository,
          useValue: mockedQuizRepository,
        },
        {
          provide: QuestionsService,
          useValue: mockedQuestionsService,
        },
        {
          provide: AnswersService,
          useValue: mockedAnswersService,
        },
        {
          provide: UsersService,
          useValue: mockedUsersService,
        },
        {
          provide: CompaniesService,
          useValue: mockedCompaniesService,
        },
        {
          provide: CompanyMembersService,
          useValue: mockedCompanyMembersService,
        },
        {
          provide: NotificationsService,
          useValue: mockedNotificationsService,
        },
        {
          provide: QuizAttemptsService,
          useValue: mockedQuizAttemptsService,
        },
        {
          provide: DataSource,
          useValue: mockedDataSource,
        },
        {
          provide: CACHE_MANAGER,
          useValue: mockedCache,
        },
      ],
    }).compile();

    quizzesService = module.get<QuizzesService>(QuizzesService);
    quizRepository = module.get(QuizRepository);
    answersService = module.get(AnswersService);
    usersService = module.get(UsersService);
    companiesService = module.get(CompaniesService);
    companyMembersService = module.get(CompanyMembersService);
    quizAttemptsService = module.get(QuizAttemptsService);
    cache = module.get(CACHE_MANAGER);

    quizRepository.findFullQuiz.mockResolvedValue(mockedQuiz as Quiz);
    companiesService.findOneById.mockResolvedValue(mockedCompany as Company);
    companyMembersService.findCompanyMember.mockResolvedValue(
      mockedMember as unknown as CompanyMember,
    );
    usersService.findById.mockResolvedValue(mockedUser);
    cache.get.mockResolvedValue([]);
    cache.set.mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.clearAllMocks();
    transaction.mockClear();
  });

  describe('startQuiz', () => {
    it('user have attempts to take a quiz', async () => {
      quizAttemptsService.findQuizAttempts.mockResolvedValue([]);

      const result = await quizzesService.startQuiz(
        mockedMember.id,
        mockedCompany.id,
        mockedQuiz.id,
      );

      expect(result).toMatchObject(mockedQuiz);
      expect(companyMembersService.findCompanyMember.mock.calls[0]).toEqual([
        mockedQuiz.companyId,
        mockedMember.id,
      ]);
    });

    it('user don`t have attempts to take a quiz', async () => {
      quizAttemptsService.findQuizAttempts.mockResolvedValue([
        { id: 1 },
      ] as QuizAttempt[]);

      await expect(
        quizzesService.startQuiz(
          mockedMember.id,
          mockedCompany.id,
          mockedQuiz.id,
        ),
      ).rejects.toThrow(
        new ConflictException('You have used up your attempts for this quiz'),
      );

      expect(quizAttemptsService.findQuizAttempts.mock.calls).toHaveLength(1);
    });
  });

  describe('submitQuiz', () => {
    it('submiting quiz (1/2 correct answers)', async () => {
      answersService.findCorrectAnswer
        .mockResolvedValueOnce(mockedCorrectAnswer as Answer)
        .mockResolvedValueOnce(null);

      quizAttemptsService.create.mockResolvedValue(
        mockedQuizAttempt as unknown as QuizAttempt,
      );

      const result = await quizzesService.submitQuiz(
        mockedMember.id,
        quizSubmitData,
      );

      expect(transaction).toHaveBeenCalledTimes(1);
      expect(
        companyMembersService.updateMemberAverageScore.mock.calls,
      ).toHaveLength(1);
      expect(usersService.updateUserOverallScore.mock.calls).toHaveLength(1);
      expect(quizAttemptsService.create.mock.calls[0]).toEqual([
        {
          memberId: mockedMember.id,
          quizId: mockedQuiz.id,
          answersCount: 2,
          rightAnswersCount: 1,
          score: 0.5,
        },
      ]);
      expect(result).toMatchObject({
        id: mockedQuizAttempt.id,
        userId: mockedMember.id,
        userEmail: mockedMember.email,
        quizId: mockedQuiz.id,
        companyId: mockedCompany.id,
        score: 0.5,
        answers: 2,
        rightAnswers: 1,
      });
    });

    it('invalid quiz submiting', async () => {
      const invalidSubmitDto = {
        ...quizSubmitData,
        questions: [
          {
            ...quizSubmitData.questions[0],
            answers: [],
          },
          quizSubmitData.questions[1],
        ],
      };

      await expect(
        quizzesService.submitQuiz(mockedMember.id, invalidSubmitDto),
      ).rejects.toThrow(
        new ConflictException(
          'For question with ID:1 are available only 1 answers',
        ),
      );

      expect(
        companyMembersService.updateMemberAverageScore.mock.calls,
      ).toHaveLength(0);
      expect(usersService.updateUserOverallScore.mock.calls).toHaveLength(0);
      expect(cache.set.mock.calls).toHaveLength(0);
    });
  });
});
