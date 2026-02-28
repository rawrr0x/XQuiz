import { User } from '../modules/users/user.entity';
import { DataSource } from 'typeorm';
import 'dotenv/config';
import { Company } from '../modules/companies/company.entity';
import { Request } from '../modules/requests/request.entity';
import { Invite } from '../modules/invites/invite.entity';
import { CompanyMember } from '../modules/company-members/company-member.entity';

export const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT),
  username: process.env.POSTGRES_USER,
  password: String(process.env.POSTGRES_PASSWORD),
  database: process.env.POSTGRES_DB,
  entities: [User, Company, Request, Invite, CompanyMember],
  migrations: [__dirname + '/migrations/**/*{.js,.ts}'],
  logging: true,
});
