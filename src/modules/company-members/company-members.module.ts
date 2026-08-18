import { Module } from '@nestjs/common';
import { CompanyMemberRepository } from './company-member.repository';
import { CompanyMembersService } from './company-members.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyMember } from './company-member.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CompanyMember])],
  providers: [CompanyMemberRepository, CompanyMembersService],
  exports: [CompanyMemberRepository, CompanyMembersService],
})
export class CompanyMembersModule {}
