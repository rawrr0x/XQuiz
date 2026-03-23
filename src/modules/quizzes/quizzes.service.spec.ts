import { DataSource } from 'typeorm';
import { CompaniesService } from '../companies/companies.service';
import { CompanyMembersService } from '../company-members/company-members.service';
import { NotificationsService } from '../notifications/notifications.service';
import { UsersService } from '../users/users.service';
import { AnswersService } from './answers/answers.service';
import { QuestionsService } from './questions/questions.service';
import { QuizAttemptsService } from './quiz-attempts/quiz-attempts.service';
import { QuizRepository } from './quiz.repository';
import { QuizzesService } from './quizzes.service';
import { mockedMember } from '../../../test/mock-data/member';
import { Test, TestingModule } from '@nestjs/testing';
import { mockedQuiz, mockedQuizAttempt } from '../../../test/mock-data/quiz';
import { mockedCompany } from '../../../test/mock-data/company';
import { mockedCorrectAnswer } from '../../../test/mock-data/answers';
import { Quiz } from './quiz.entity';
import { Company } from '../companies/company.entity';
import { CompanyMember } from '../company-members/company-member.entity';
import { User } from '../users/user.entity';
import { QuizAttempt } from './quiz-attempts/quiz-attempt.entity';

describe('QuizzesService', () => {
  let quizzesService: QuizzesService;
  let quizRepository: jest.Mocked<QuizRepository>;
  let questionsService: jest.Mocked<QuestionsService>;
  let answersService: jest.Mocked<AnswersService>;
  let usersService: jest.Mocked<UsersService>;
  let companiesService: jest.Mocked<CompaniesService>;
  let companyMembersService: jest.Mocked<CompanyMembersService>;
  let notificationsService: jest.Mocked<NotificationsService>;
  let quizAttemptsService: jest.Mocked<QuizAttemptsService>;
  let dataSource: jest.Mocked<DataSource>;

  beforeEach(async () => {
    const mockedQuizRepository = {
      findFullQuiz: jest.fn(),
      findOneById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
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
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      transaction: jest.fn((callback) => callback()),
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
          provide: 'CACHE_MANAGER',
          useValue: mockedCache,
        },
      ],
    }).compile();

    quizzesService = module.get<QuizzesService>(QuizzesService);
    quizRepository = module.get(QuizRepository);
    questionsService = module.get(QuestionsService);
    answersService = module.get(AnswersService);
    usersService = module.get(UsersService);
    companiesService = module.get(CompaniesService);
    companyMembersService = module.get(CompanyMembersService);
    notificationsService = module.get(NotificationsService);
    quizAttemptsService = module.get(QuizAttemptsService);
    dataSource = module.get(DataSource);

    quizRepository.findFullQuiz.mockResolvedValue(mockedQuiz as Quiz);
    companiesService.findOneById.mockResolvedValue(mockedCompany as Company);
    companyMembersService.findCompanyMember.mockResolvedValue(
      mockedMember as unknown as CompanyMember,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('startQuiz', () => {
    it('return quiz to client', async () => {
      quizAttemptsService.findQuizAttempts.mockResolvedValue([]);

      const result = await quizzesService.startQuiz(
        mockedMember.id,
        mockedCompany.id,
        mockedQuiz.id,
      );

      expect(result).toMatchObject(mockedQuiz);
    });
  });

  describe('submitQuiz', () => {
    it('return quiz attempt result (1/2 correct answers)', async () => {
      usersService.findById.mockResolvedValue(mockedMember as unknown as User);
      answersService.findCorrectAnswer.mockResolvedValue(
        mockedCorrectAnswer as any,
      );
      quizAttemptsService.create.mockResolvedValue(
        mockedQuizAttempt as unknown as QuizAttempt,
      );

      const rightQuestions = 1;
      const questions = mockedQuiz.questions.length;
      const score = rightQuestions / questions;

      const result = await quizAttemptsService.create({
        memberId: mockedMember.id,
        quizId: mockedQuiz.id,
        answersCount: questions,
        rightAnswersCount: rightQuestions,
        score,
      });

      expect(result).toMatchObject(mockedQuizAttempt);
    });
  });
});
