import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './modules/users/users.module';
import { DatabaseModule } from './db/database.module';
import { AuthModule } from './modules/auth/auth.module';
<<<<<<< BE-8-company-crud
import { CompaniesModule } from './modules/companies/companies.module';
=======
>>>>>>> develop

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
      isGlobal: true,
    }),
    DatabaseModule,
    UsersModule,
    AuthModule,
<<<<<<< BE-8-company-crud
    CompaniesModule,
=======
>>>>>>> develop
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
