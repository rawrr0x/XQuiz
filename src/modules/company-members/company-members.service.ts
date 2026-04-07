import { ConflictException, Injectable } from '@nestjs/common';
import { CompanyMemberRepository } from './company-member.repository';
import { PaginationDto } from '../../common/utils/pagination/pagination.dto';
import { CompanyMember } from './company-member.entity';
import { CompanyRole } from '../../common/enums/company-role.enum';
import { Period } from '../../common/enums/period.enum';
import { calculatePeriod } from '../../common/utils/calculate-period.util';
import { Pagination } from '../../common/utils/pagination/pagination.util';
import { MemberReturn } from '../../common/interfaces/member-return.interface';
import { MemberLastCompletion } from '../../common/interfaces/member-last-completion.interface';

@Injectable()
export class CompanyMembersService {
  constructor(
    private readonly companyMemberRepository: CompanyMemberRepository,
  ) {}

  async findCompanyMembers(companyId: number, paginationDto: PaginationDto) {
    const pagination = new Pagination<MemberReturn>(paginationDto);

    const { data, total } =
      await this.companyMemberRepository.findCompanyMembers(
        companyId,
        pagination.limit,
        pagination.offset(),
      );

    const correctData = data.map(
      (member) =>
        ({
          id: member.id,
          role: member.companyRole,
          userId: member.user.id,
          email: member.user.email,
          name: member.user.name,
        }) as MemberReturn,
    );

    return pagination.result(total, correctData);
  }

  async findMembersLastCompletions(
    companyId: number,
    paginationDto: PaginationDto,
  ) {
    const pagination = new Pagination<MemberLastCompletion>(paginationDto);

    const { data, total } =
      await this.companyMemberRepository.findCompanyMembers(
        companyId,
        pagination.limit,
        pagination.offset(),
      );

    const membersLastCompletions = data.map(
      (member) =>
        ({
          memberId: member.id,
          email: member.user.email,
          completedAt: member.attempts[member.attempts.length - 1].createdAt,
        }) as MemberLastCompletion,
    );

    return pagination.result(total, membersLastCompletions);
  }

  async findMembersAnalyticsByCompany(
    companyId: number,
    period: Period,
    paginationDto: PaginationDto,
  ) {
    const { dateStart, dateEnd } = calculatePeriod(period);
    return this.companyMemberRepository.findMembersAnalyticsByCompany(
      companyId,
      dateStart,
      dateEnd,
      paginationDto,
    );
  }

  async findUserMemberships(userId: number, paginationDto: PaginationDto) {
    return this.companyMemberRepository.findUserMemberships(
      userId,
      paginationDto,
    );
  }

  async findAllUserMemberships(userId: number) {
    return this.companyMemberRepository.findAllUserMemberships(userId);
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
