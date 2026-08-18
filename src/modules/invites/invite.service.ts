import {
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InviteRepository } from './invite.repository';
import { CreateInviteDto } from './dto/create-invite.dto';
import { UsersService } from '../users/users.service';
import { CompaniesService } from '../companies/companies.service';
import { CompanyMembersService } from '../company-members/company-members.service';
import { PaginationDto } from '../../common/utils/pagination/pagination.dto';

@Injectable()
export class InviteService {
  constructor(
    private readonly inviteRepository: InviteRepository,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
    @Inject(forwardRef(() => CompaniesService))
    private readonly companiesService: CompaniesService,
    private readonly companyMembersService: CompanyMembersService,
  ) {}

  async findOneById(id: number) {
    return this.inviteRepository.findOneById(id);
  }

  async findUserInvites(userId: number, paginationDto: PaginationDto) {
    return this.inviteRepository.findUserInvites(userId, paginationDto);
  }

  async findCompanyInvites(companyId: number, paginationDto: PaginationDto) {
    return this.inviteRepository.findCompanyInvites(companyId, paginationDto);
  }

  async create(dto: CreateInviteDto, companyId: number, ownerId: number) {
    const { userId } = dto;
    const user = await this.usersService.findById(userId);
    const company = await this.companiesService.findOneById(companyId, ownerId);

    if (!user || !company) {
      throw new UnauthorizedException();
    }

    const existingMember = await this.companyMembersService.findCompanyMember(
      companyId,
      userId,
    );

    if (existingMember) {
      throw new ConflictException('User already joined company');
    }

    const existingInvite = await this.inviteRepository.findExistingInvite(
      user.id,
      company.id,
    );

    if (existingInvite) {
      throw new ConflictException('Invite already exists');
    }

    return this.inviteRepository.create(dto, companyId);
  }

  async delete(id: number) {
    return this.inviteRepository.delete(id);
  }
}
