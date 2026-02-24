import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/user.entity';
import { Company } from '../companies/company.entity';
import { Invite } from './invite.entity';
import { InviteRepository } from './invite.repository';
import { InviteService } from './invite.service';
import { CompaniesModule } from '../companies/companies.module';
import { UsersModule } from '../users/users.module';
import { CompanyMembersModule } from '../company-members/company-members.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Company, Invite]),
    forwardRef(() => UsersModule),
    forwardRef(() => CompaniesModule),
    CompanyMembersModule,
  ],
  providers: [InviteRepository, InviteService],
  exports: [InviteRepository, InviteService],
})
export class InviteModule {}
