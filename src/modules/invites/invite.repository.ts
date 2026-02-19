import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/common/base.repository';
import { Invite } from './invite.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class InviteRepository extends BaseRepository<Invite> {
  constructor(@InjectRepository(Invite) inviteRepository: Repository<Invite>) {
    super(inviteRepository);
  }

  async create(description: string, companyId: number, userId: number) {
    const invite = this.repository.create({ description, companyId, userId });
    return this.repository.save(invite);
  }

  async findExistingInvite(userId: number, companyId: number) {
    const invite = await this.repository.findOne({
      where: {
        userId,
        companyId,
      },
    });

    if (!invite) {
      throw new HttpException('INVITE NOT FOUND', HttpStatus.NOT_FOUND);
    }

    return invite;
  }
}
