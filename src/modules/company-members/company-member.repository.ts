import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseRepository } from 'src/common/base.repository';
import { CompanyMember } from './company-member.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class CompanyMemberRepository extends BaseRepository<CompanyMember> {
  constructor(
    @InjectRepository(CompanyMember)
    companyMemberRepository: Repository<CompanyMember>,
  ) {
    super(companyMemberRepository);
  }

  async findUserByMember(memberId: number) {
    const member = await this.repository.findOne({
      where: { id: memberId },
      relations: ['user'],
    });

    if (!member) {
      throw new NotFoundException();
    }

    return member.user;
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

  async create(userId: number, companyId: number) {
    const member = this.repository.create({ userId, companyId });
    return this.repository.save(member);
  }
}
