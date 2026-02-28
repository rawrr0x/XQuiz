import { forwardRef, Module } from '@nestjs/common';
import { CompanyRepository } from './company.repository';
import { CompaniesController } from './companies.controller';
import { CompaniesService } from './companies.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from './company.entity';
import { UsersModule } from '../users/users.module';
import { InviteModule } from '../invites/invite.module';
import { Request } from '../requests/request.entity';
import { Invite } from '../invites/invite.entity';
import { CompanyMember } from '../company-members/company-member.entity';
import { CompanyMembersModule } from '../company-members/company-members.module';
import { RequestModule } from '../requests/request.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Company, Invite, Request, CompanyMember]),
    forwardRef(() => UsersModule),
    forwardRef(() => InviteModule),
    forwardRef(() => RequestModule),
    CompanyMembersModule,
  ],
  controllers: [CompaniesController],
  providers: [CompanyRepository, CompaniesService],
  exports: [CompanyRepository, CompaniesService],
})
export class CompaniesModule {}
