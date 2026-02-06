import { User } from '../modules/users/user.entity';
import { DataSource } from 'typeorm';

export const dataSource = new DataSource({
  type: 'postgres',
  host: 'xquiz-postgres',
  port: 5432,
  username: 'postgres',
  password: 'md3sNF38Dfnr4infeE',
  database: 'db_xquiz',
  entities: [User],
  migrations: [__dirname + '/migrations/**/*{.js,.ts}'],
  logging: true,
});
