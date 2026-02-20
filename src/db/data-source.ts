import { User } from '../modules/users/user.entity';
import { DataSource } from 'typeorm';
import 'dotenv/config';
<<<<<<< BE-8-company-crud
import { Company } from '../modules/companies/company.entity';
=======
>>>>>>> develop

export const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT),
  username: process.env.POSTGRES_USER,
  password: String(process.env.POSTGRES_PASSWORD),
  database: process.env.POSTGRES_DB,
  entities: [User, Company],
  migrations: [__dirname + '/migrations/**/*{.js,.ts}'],
  logging: true,
});
