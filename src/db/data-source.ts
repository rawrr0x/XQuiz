import { User } from '../modules/users/user.entity';
import { DataSource } from 'typeorm';
import 'dotenv/config';
import { Company } from '../modules/companies/company.entity';
import { Request } from '../modules/requests/request.entity';
import { Invite } from '../modules/invites/invite.entity';
import { CompanyMember } from '../modules/company-members/company-member.entity';
import { Quiz } from '../modules/quizzes/quiz.entity';
import { Question } from '../modules/quizzes/questions/question.entity';
import { Answer } from '../modules/quizzes/answers/answer.entity';
import { QuizAttempt } from '../modules/quizzes/quiz-attempts/quiz-attempt.entity';

export const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT),
  username: process.env.POSTGRES_USER,
  password: String(process.env.POSTGRES_PASSWORD),
  database: process.env.POSTGRES_DB,
  entities: [
    User,
    Company,
    Request,
    Invite,
    CompanyMember,
    Quiz,
    Question,
    Answer,
    QuizAttempt,
  ],
  migrations: [__dirname + '/migrations/**/*{.js,.ts}'],
  logging: true,
});
