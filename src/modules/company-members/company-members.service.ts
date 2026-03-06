import {
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import { CompanyMemberRepository } from './company-member.repository';
import { CompaniesService } from '../companies/companies.service';
import { PaginationDto } from 'src/common/utils/pagination/pagination.dto';
import { CompanyMember } from './company-member.entity';
import { CompanyRole } from 'src/common/enums/company-role.enum';

@Injectable()
export class CompanyMembersService {
  constructor(
    private readonly companyMemberRepository: CompanyMemberRepository,
    @Inject(forwardRef(() => CompaniesService))
    private readonly companiesService: CompaniesService,
  ) {}

  async findCompanyMembers(companyId: number, paginationDto: PaginationDto) {
    return this.companyMemberRepository.findCompanyMembers(
      companyId,
      paginationDto,
    );
  }

  async findUserMemberships(userId: number, paginationDto: PaginationDto) {
    return this.companyMemberRepository.findUserMemberships(
      userId,
      paginationDto,
    );
  }

  async findCompanyAdmins(companyId: number, paginationDto: PaginationDto) {
    return this.companyMemberRepository.findCompanyAdmins(
      companyId,
      paginationDto,
    );
  }

  async findCompanyMember(companyId: number, userId: number) {
    return this.companyMemberRepository.findCompanyMember(companyId, userId);
  }

  async setMemberRole(member: CompanyMember, role: CompanyRole) {
    return this.companyMemberRepository.setMemberRole(member, role);
  }

  async updateMemberAverageScore(
    memberId: number,
    answers: number,
    rightAnswers: number,
  ) {
    return this.companyMemberRepository.updateMemberAverageScore(
      memberId,
      answers,
      rightAnswers,
    );
  }

  async create(userId: number, companyId: number) {
    const existingMember = await this.findCompanyMember(companyId, userId);

    if (existingMember) {
      throw new ConflictException('Member already exists');
    }

    return this.companyMemberRepository.create(userId, companyId);
  }

  async delete(id: number) {
    return this.companyMemberRepository.delete(id);
  }
}
