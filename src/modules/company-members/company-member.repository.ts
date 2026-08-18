import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseRepository } from '../../common/base.repository';
import { CompanyMember } from './company-member.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { PaginationDto } from '../../common/utils/pagination/pagination.dto';
import { Pagination } from '../../common/utils/pagination/pagination.util';
import { MemberReturn } from '../../common/interfaces/member-return.interface';
import { Company } from '../companies/company.entity';
import { CompanyRole } from '../../common/enums/company-role.enum';
import { MemberAnalytics } from '../../common/interfaces/member-analytics.interface';

@Injectable()
export class CompanyMemberRepository extends BaseRepository<CompanyMember> {
  constructor(
    @InjectRepository(CompanyMember)
    companyMemberRepository: Repository<CompanyMember>,
  ) {
    super(companyMemberRepository);
  }

  async findUserMemberships(userId: number, paginationDto: PaginationDto) {
    const pagination = new Pagination<Company>(paginationDto);

    const [data, total] = await this.repository.findAndCount({
      where: { userId },
      relations: ['company'],
      take: Number(pagination.limit),
      skip: Number(pagination.offset()),
    });

    const correctData = data.map((member) => member.company);

    return pagination.result(total, correctData);
  }

  async findAllUserMemberships(userId: number) {
    const memberships = await this.repository.find({
      where: { userId },
    });

    return memberships;
  }

  async findCompanyMembers(companyId: number, limit: number, offset: number) {
    const [data, total] = await this.repository.findAndCount({
      where: { companyId },
      relations: ['user', 'attempts'],
      take: limit,
      skip: offset,
    });

    return {
      data,
      total,
    };
  }

  async findMembersAnalyticsByCompany(
    companyId: number,
    dateStart: Date,
    dateEnd: Date,
    paginationDto: PaginationDto,
  ) {
    const pagination = new Pagination<MemberAnalytics>(paginationDto);

    const [data, total] = await this.repository.findAndCount({
      where: {
        companyId,
        updatedAt: Between(dateStart, dateEnd),
      },
      relations: ['user'],
      take: Number(pagination.limit),
      skip: Number(pagination.offset()),
    });

    const correctData = data.map(
      (member) =>
        ({
          memberId: member.id,
          email: member.user.email,
          averageScore: member.averageScore,
        }) as MemberAnalytics,
    );

    return pagination.result(total, correctData);
  }

  async findCompanyAdmins(companyId: number, paginationDto: PaginationDto) {
    const pagination = new Pagination<MemberReturn>(paginationDto);

    const [data, total] = await this.repository.findAndCount({
      where: { companyId, companyRole: CompanyRole.ADMIN },
      relations: ['user'],
      take: Number(pagination.limit),
      skip: Number(pagination.offset()),
    });

    const correctData = data.map(
      (member) =>
        ({
          id: member.user.id,
          role: member.companyRole,
          email: member.user.email,
          name: member.user.name,
        }) as MemberReturn,
    );

    return pagination.result(total, correctData);
  }

  async findCompanyMember(
    companyId: number,
    userId: number,
  ): Promise<CompanyMember | null> {
    const member = await this.repository.findOne({
      where: {
        companyId,
        userId,
      },
    });
    return member;
  }

  async setMemberRole(member: CompanyMember, role: CompanyRole) {
    if (member.companyRole === role) {
      throw new NotFoundException('Member already have this role');
    }

    member.companyRole = role;
    return this.repository.save(member);
  }

  async updateMemberAverageScore(
    memberId: number,
    answers: number,
    rightAnswers: number,
  ) {
    const member = await this.repository.findOne({
      where: { id: memberId },
      relations: ['attempts'],
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    const updatedScore =
      (member.rightAnswersAmount + rightAnswers) /
      (member.answersAmount + answers);

    const currentMemberAnswers = member.answersAmount + answers;
    const currentMemberRightAnswers = member.rightAnswersAmount + rightAnswers;

    await this.repository.update(member.id, {
      answersAmount: currentMemberAnswers,
      rightAnswersAmount: currentMemberRightAnswers,
      averageScore: updatedScore,
    });

    return member.averageScore;
  }

  async create(userId: number, companyId: number) {
    const member = this.repository.create({ userId, companyId });
    return this.repository.save(member);
  }
}
