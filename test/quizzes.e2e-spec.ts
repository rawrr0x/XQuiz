import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  NotFoundException,
  ValidationPipe,
} from '@nestjs/common';
import request, { Response } from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { DataSource } from 'typeorm';
import { ownerLoginData, ownerRegisterData } from './mock-data/owner';
import { companyCreateData } from './mock-data/company';
import TestAgent from 'supertest/lib/agent';
import cookieParser from 'cookie-parser';
import { memberLoginData, memberRegisterData } from './mock-data/member';
import { inviteCreateData } from './mock-data/invite';
import { quizCreateData, quizSubmitData } from './mock-data/quiz';
import { Invite } from '../src/modules/invites/invite.entity';
import { Quiz } from '../src/modules/quizzes/quiz.entity';
import { Company } from '../src/modules/companies/company.entity';
import { User } from '../src/modules/users/user.entity';
import { QuizAttempt } from '../src/modules/quizzes/quiz-attempts/quiz-attempt.entity';
import { CompanyMember } from '../src/modules/company-members/company-member.entity';
import { ErrorResponse } from './mock-data/error-response.interface';

describe('Quizzes Controller (e2e)', () => {
  let app: INestApplication<App>;
  let container: StartedPostgreSqlContainer;
  let member: Response;
  let owner: Response;
  let company: Response;
  let invite: Response;
  let quiz: Response;
  let agent: TestAgent;
  let companyId: number;
  let memberId: number;
  let inviteId: number;
  let quizId: number;
  let memberBody: User;
  let companyMemberBody: CompanyMember;
  let companyBody: Company;
  let inviteBody: Invite;
  let quizBody: Quiz;
  let quizAttemptBody: QuizAttempt;
  let errorResponseBody: ErrorResponse;

  beforeAll(async () => {
    process.env.REDIS_HOST = 'localhost';
    container = await new PostgreSqlContainer('postgres:18').start();

    process.env.POSTGRES_HOST = container.getHost();
    process.env.POSTGRES_PORT = container.getPort().toString();
    process.env.POSTGRES_USER = container.getUsername();
    process.env.POSTGRES_PASSWORD = container.getPassword();
    process.env.POSTGRES_DB = container.getDatabase();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    const dataSource = app.get(DataSource);
    await dataSource.synchronize(true);

    agent = request.agent(app.getHttpServer());

    owner = await agent.post('/auth/register').send(ownerRegisterData);

    member = await agent.post('/auth/register').send(memberRegisterData);

    member = await agent.get('/users/me');
    memberBody = member.body as User;
    memberId = memberBody.id;
  }, 60000);

  afterAll(async () => {
    await app.close();
    await container.stop();
  });

  describe('POST/companies', () => {
    it('create company', async () => {
      owner = await agent.post('/auth/login').send(ownerLoginData);

      company = await agent.post('/companies').send(companyCreateData);
      companyBody = company.body as Company;
      companyId = companyBody.id;

      expect(companyBody.name).toBe(companyCreateData.name);
    });
  });

  describe('POST/companies/{companyId}/invites', () => {
    it('Invite user to company', async () => {
      invite = await agent
        .post(`/companies/${companyId}/invites`)
        .send(inviteCreateData);

      inviteBody = invite.body as Invite;
      inviteId = inviteBody.id;

      expect(inviteBody.userId).toBe(memberId);
    });

    it('Invite wrong user to company', async () => {
      inviteCreateData.userId = 123;

      invite = await agent
        .post(`/companies/${companyId}/invites`)
        .send(inviteCreateData);

      errorResponseBody = invite.body as ErrorResponse;

      expect(errorResponseBody.message).toBe('Not Found');
    });
  });

  describe('POST/users/invites/accept/{inviteId}', () => {
    it('Accept invite from company', async () => {
      member = await agent.post('/auth/login').send(memberLoginData);

      const res = await agent.post(`/users/invites/accept/${inviteId}`);

      companyMemberBody = res.body as CompanyMember;

      expect(companyMemberBody.companyId).toBe(companyId);
    });

    it('Accept wrong invite from company', async () => {
      member = await agent.post('/auth/login').send(memberLoginData);

      const res = await agent.post(`/users/invites/accept/${123}`);

      errorResponseBody = res.body as ErrorResponse;

      expect(errorResponseBody.message).toBe('Not Found');
    });
  });

  describe('POST/quizzes/{companyId}', () => {
    it('Create quiz', async () => {
      owner = await agent.post('/auth/login').send(ownerLoginData);

      quiz = await agent.post(`/quizzes/${companyId}`).send(quizCreateData);

      quizBody = quiz.body as Quiz;
      quizId = quizBody.id;

      expect(quiz.body).toMatchObject(quizCreateData);
    });

    it('Create quiz with wrong structure', async () => {
      owner = await agent.post('/auth/login').send(ownerLoginData);

      const correctMaxAnswersCount =
        quizCreateData.questions[0].maxAnswersCount;
      quizCreateData.questions[0].maxAnswersCount = 23;

      const res = await agent
        .post(`/quizzes/${companyId}`)
        .send(quizCreateData);

      errorResponseBody = res.body as ErrorResponse;

      expect(errorResponseBody.message).toBe(
        `Question must have minimum ${quizCreateData.questions[0].maxAnswersCount + 1} answers`,
      );

      quizCreateData.questions[0].maxAnswersCount = correctMaxAnswersCount;
    });
  });

  describe('POST/quizzes/{companyId}/submit/{quizId}', () => {
    it('Complete quiz (1/2 right answers)', async () => {
      member = await agent.post('/auth/login').send(memberLoginData);

      quiz = await agent.post(`/quizzes/${companyId}/start/${quizId}`);

      expect(quiz.body).toMatchObject(quizCreateData);

      quiz = await agent
        .post(`/quizzes/${companyId}/submit/${quizId}`)
        .send(quizSubmitData);

      quizAttemptBody = quiz.body as QuizAttempt;

      expect(quizAttemptBody.score).toBe(0.5);
    });
  });

  describe('GET/users/me', () => {
    it('Get updated user info', async () => {
      const memberInfo = await agent.get('/users/me');

      memberBody = memberInfo.body as User;

      expect(memberBody.overallScore).toBe(0.5);
      expect(memberBody.attemptsAmount).toBe(1);
      expect(memberBody.answersAmount).toBe(2);
      expect(memberBody.rightAnswersAmount).toBe(1);
    });
  });
});
