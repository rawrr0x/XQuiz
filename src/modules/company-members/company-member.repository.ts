import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseRepository } from 'src/common/base.repository';
import { CompanyMember } from './company-member.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginationDto } from 'src/common/utils/pagination/pagination.dto';
import { Pagination } from 'src/common/utils/pagination/pagination.util';
import { MemberReturn } from 'src/common/interfaces/member-return.interface';
import { Company } from '../companies/company.entity';
import { CompanyRole } from 'src/common/enums/company-role.enum';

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

  async findCompanyMembers(companyId: number, paginationDto: PaginationDto) {
    const pagination = new Pagination<MemberReturn>(paginationDto);

    const [data, total] = await this.repository.findAndCount({
      where: { companyId },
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

    let updatedScore = member.averageScore;

    if (member.attempts.length === 1) {
      const currentMemberAnswers = member.answersAmount + answers;
      const currentMemberRightAnswers =
        member.rightAnswersAmount + rightAnswers;

      updatedScore = rightAnswers / answers;

      await this.repository.update(member.id, {
        answersAmount: currentMemberAnswers,
        rightAnswersAmount: currentMemberRightAnswers,
        averageScore: updatedScore,
      });

      return member.averageScore;
    }

    updatedScore =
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
