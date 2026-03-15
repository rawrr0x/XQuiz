import { forwardRef, Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UserRepository } from './users.repository';
import { Company } from '../companies/company.entity';
import { CompaniesModule } from '../companies/companies.module';
import { InviteModule } from '../invites/invite.module';
import { CompanyMembersModule } from '../company-members/company-members.module';
import { RequestModule } from '../requests/request.module';
import { QuizAttemptsModule } from '../quizzes/quiz-attempts/quiz-attempts.module';
import { QuizzesModule } from '../quizzes/quizzes.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Company]),
    forwardRef(() => CompaniesModule),
    forwardRef(() => InviteModule),
    forwardRef(() => RequestModule),
    CompanyMembersModule,
    QuizAttemptsModule,
    forwardRef(() => QuizzesModule),
    forwardRef(() => NotificationsModule),
  ],
  controllers: [UsersController],
  providers: [UserRepository, UsersService],
  exports: [UserRepository, UsersService],
})
export class UsersModule {}
