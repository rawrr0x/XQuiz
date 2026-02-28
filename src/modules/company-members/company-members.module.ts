import { forwardRef, Module } from '@nestjs/common';
import { CompanyMemberRepository } from './company-member.repository';
import { CompanyMembersService } from './company-members.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyMember } from './company-member.entity';
import { CompaniesModule } from '../companies/companies.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([CompanyMember]),
    forwardRef(() => CompaniesModule),
  ],
  providers: [CompanyMemberRepository, CompanyMembersService],
  exports: [CompanyMemberRepository, CompanyMembersService],
})
export class CompanyMembersModule {}
