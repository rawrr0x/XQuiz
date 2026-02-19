import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InviteRepository } from './invite.repository';
import { CreateInviteDto } from './dto/create-invite.dto';
import { CompaniesService } from '../companies/companies.service';
import { Status } from 'src/common/enums/status.enum';
import { UsersService } from '../users/users.service';

@Injectable()
export class InviteService {
  constructor(
    private readonly inviteRepository: InviteRepository,
    private readonly usersService: UsersService,
    private readonly companiesService: CompaniesService,
  ) {}

  async create(dto: CreateInviteDto, ownerId: number) {
    const user = await this.usersService.findByEmail(dto.email);
    const company = await this.companiesService.findOneById(dto.companyId);

    if (!user) {
      throw new HttpException('USER NOT FOUND', HttpStatus.NOT_FOUND);
    }

    if (!company || company.owner.id !== ownerId) {
      throw new HttpException('COMPANY NOT FOUND', HttpStatus.NOT_FOUND);
    }

    // add user company membering check

    const existingInvite = await this.inviteRepository.findExistingInvite(
      user.id,
      dto.companyId,
    );

    if (existingInvite && existingInvite.status === Status.PENDING) {
      throw new HttpException('USER ALREADY INVITED', HttpStatus.CONFLICT);
    }

    return this.inviteRepository.create(
      dto.description,
      dto.companyId,
      user.id,
    );
  }
}
