import {
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import { CompanyMemberRepository } from './company-member.repository';
import { CompaniesService } from '../companies/companies.service';
import { MemberReturn } from 'src/common/interfaces/member-return.interface';
import { PaginationDto } from 'src/common/utils/pagination/pagination.dto';

@Injectable()
export class CompanyMembersService {
  constructor(
    private readonly companyMemberRepository: CompanyMemberRepository,
    @Inject(forwardRef(() => CompaniesService))
    private readonly companiesService: CompaniesService,
  ) {}

  async findUserByMember(memberId: number): Promise<MemberReturn> {
    const { email, name, id } =
      await this.companyMemberRepository.findUserByMember(memberId);

    return {
      email,
      name,
      id,
    };
  }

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

  async findCompanyMember(companyId: number, userId: number) {
    return this.companyMemberRepository.findCompanyMember(companyId, userId);
  }

  async create(userId: number, companyId: number) {
    const existingMember = await this.findCompanyMember(companyId, userId);

    if (existingMember) {
      throw new ConflictException();
    }

    return this.companyMemberRepository.create(userId, companyId);
  }

  async delete(id: number) {
    return this.companyMemberRepository.delete(id);
  }
}
