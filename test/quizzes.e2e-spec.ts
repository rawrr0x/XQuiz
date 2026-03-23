/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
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
    memberId = member.body.id;
  }, 60000);

  afterAll(async () => {
    await app.close();
    await container.stop();
  });

  describe('POST/companies', () => {
    it('create company', async () => {
      owner = await agent.post('/auth/login').send(ownerLoginData);

      company = await agent.post('/companies').send(companyCreateData);
      companyId = company.body.id;

      expect(company.body.name).toBe(companyCreateData.name);
    });
  });

  describe('POST/companies/{companyId}/invites', () => {
    it('Invite user to company', async () => {
      invite = await agent
        .post(`/companies/${companyId}/invites`)
        .send(inviteCreateData);
      inviteId = invite.body.id;

      expect(invite.body.userId).toBe(memberId);
    });
  });

  describe('POST/users/invites/accept/{inviteId}', () => {
    it('Accept invite from company', async () => {
      member = await agent.post('/auth/login').send(memberLoginData);

      const res = await agent.post(`/users/invites/accept/${inviteId}`);

      expect(res.body.companyId).toBe(companyId);
    });
  });

  describe('POST/quizzes/{companyId}', () => {
    it('Create quiz', async () => {
      owner = await agent.post('/auth/login').send(ownerLoginData);

      quiz = await agent.post(`/quizzes/${companyId}`).send(quizCreateData);
      quizId = quiz.body.id;

      expect(quiz.body).toMatchObject(quizCreateData);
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

      expect(quiz.body.score).toBe(0.5);
    });
  });

  describe('GET/users/me', () => {
    it('Get updated user info', async () => {
      const memberInfo = await agent.get('/users/me');

      expect(memberInfo.body.overallScore).toBe(0.5);
      expect(memberInfo.body.attemptsAmount).toBe(1);
      expect(memberInfo.body.answersAmount).toBe(2);
      expect(memberInfo.body.rightAnswersAmount).toBe(1);
    });
  });
});
