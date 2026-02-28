import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseRepository } from 'src/common/base.repository';
import { Invite } from './invite.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateInviteDto } from './dto/create-invite.dto';
import { PaginationDto } from 'src/common/utils/pagination/pagination.dto';
import { Pagination } from 'src/common/utils/pagination/pagination.util';

@Injectable()
export class InviteRepository extends BaseRepository<Invite> {
  constructor(@InjectRepository(Invite) inviteRepository: Repository<Invite>) {
    super(inviteRepository);
  }

  async findExistingInvite(userId: number, companyId: number) {
    return this.repository.findOne({
      where: {
        userId,
        companyId,
      },
    });
  }

  async findUserInvites(userId: number, paginationDto: PaginationDto) {
    const pagination = new Pagination<Invite>(paginationDto);

    const [data, total] = await this.repository.findAndCount({
      where: { userId },
      take: Number(pagination.limit),
      skip: Number(pagination.offset()),
    });

    return pagination.result(total, data);
  }

  async findCompanyInvites(companyId: number, paginationDto: PaginationDto) {
    const pagination = new Pagination<Invite>(paginationDto);

    const [data, total] = await this.repository.findAndCount({
      where: { companyId },
      take: Number(pagination.limit),
      skip: Number(pagination.offset()),
    });

    return pagination.result(total, data);
  }

  async create(dto: CreateInviteDto, companyId: number) {
    const invite = this.repository.create({ ...dto, companyId });
    return this.repository.save(invite);
  }
}
