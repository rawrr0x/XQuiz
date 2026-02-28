import { forwardRef, Module } from '@nestjs/common';
import { RequestRepository } from './request.repository';
import { RequestService } from './request.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Request } from './request.entity';
import { CompaniesModule } from '../companies/companies.module';
import { UsersModule } from '../users/users.module';
import { CompanyMembersModule } from '../company-members/company-members.module';
import { User } from '../users/user.entity';
import { Company } from '../companies/company.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Company, Request]),
    forwardRef(() => CompaniesModule),
    forwardRef(() => UsersModule),
    CompanyMembersModule,
  ],
  providers: [RequestRepository, RequestService],
  exports: [RequestRepository, RequestService],
})
export class RequestModule {}
