import {
  forwardRef,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { UserRepository } from './users.repository';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';
import { PaginationDto } from 'src/common/utils/pagination/pagination.dto';
import { PaginatedResult } from 'src/common/utils/pagination/paginated-result.interface';
import { HASH_SALT } from 'src/common/constants';
import { InviteService } from '../invites/invite.service';
import { CompanyMembersService } from '../company-members/company-members.service';
import { CompaniesService } from '../companies/companies.service';
import { Status } from 'src/common/enums/status.enum';
import { DataSource } from 'typeorm';
import { RequestService } from '../requests/request.service';
import { CreateRequestDto } from '../requests/dto/create-request.dto';
import { Pagination } from 'src/common/utils/pagination/pagination.util';
import { Company } from '../companies/company.entity';

@Injectable()
export class UsersService {
  constructor(
    private readonly userRepository: UserRepository,
    @Inject(forwardRef(() => InviteService))
    private readonly inviteService: InviteService,
    @Inject(forwardRef(() => RequestService))
    private readonly requestService: RequestService,
    @Inject(forwardRef(() => CompaniesService))
    private readonly companiesService: CompaniesService,
    private readonly companyMembersService: CompanyMembersService,
    private readonly dataSource: DataSource,
  ) {}
  async findAll(
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<User[]>> {
    Logger.log('GET:/users -> all users have been received');
    return this.userRepository.findAll(paginationDto);
  }

  async findById(id: number): Promise<User | null> {
    const res = await this.userRepository.findOneById(id);
    if (!res) {
      throw new NotFoundException();
    }
    Logger.log(`GET:/users/${id} -> user with ID:${id} have been received`);
    return res;
  }

  async findByEmail(email: string) {
    return this.userRepository.findOneByEmail(email);
  }

  async findUserInvites(id: number, paginationDto: PaginationDto) {
    return this.inviteService.findUserInvites(id, paginationDto);
  }

  async findUserRequests(id: number, paginationDto: PaginationDto) {
    return this.requestService.findUserRequests(id, paginationDto);
  }

  // delete
  // async findUserMemberships(id: number, paginationDto: PaginationDto) {
  //   return this.companyMembersService.findMembersByUser(id, paginationDto);
  // }
  // delete

  async findMemberships(id: number, paginationDto: PaginationDto) {
    const pagination = new Pagination<Company | null>(paginationDto);
    const memberships = await this.userRepository.findPaginatedMemberships(
      id,
      pagination.limit,
      pagination.offset(),
    );

    const companies = await Promise.all(
      memberships.data.map((member) =>
        this.companiesService.findOneById(member.companyId, id),
      ),
    );

    return pagination.result(memberships.total, companies);
  }

  async findOwnCompanies(id: number, paginationDto: PaginationDto) {
    const pagination = new Pagination<Company>(paginationDto);
    const companies = await this.userRepository.findOwnCompanies(
      id,
      pagination.limit,
      pagination.offset(),
    );

    return pagination.result(companies.total, companies.data);
  }

  async createRequest(
    userId: number,
    dto: CreateRequestDto,
    companyId: number,
  ) {
    return this.requestService.create(dto, userId, companyId);
  }

  async acceptInvite(id: number, inviteId: number) {
    const invite = await this.inviteService.findOneById(inviteId);

    if (!invite || invite.status !== Status.PENDING) {
      throw new NotFoundException();
    }

    const { userId, companyId } = invite;

    if (userId !== id) {
      throw new NotFoundException();
    }

    return await this.dataSource.transaction(async () => {
      const companyMember = await this.companyMembersService.create(
        userId,
        companyId,
      );

      //invite.status = Status.ACCEPTED;
      await this.inviteService.delete(invite.id);

      return companyMember;
    });
  }

  async declineInvite(id: number, inviteId: number) {
    const invite = await this.inviteService.findOneById(inviteId);

    if (!invite || invite.status !== Status.PENDING) {
      throw new NotFoundException();
    }

    const { userId } = invite;

    if (userId !== id) {
      throw new NotFoundException();
    }

    return this.inviteService.delete(invite.id);
  }

  async leaveCompany(userId: number, companyId: number) {
    const company = await this.companiesService.findOneById(companyId, userId);

    if (!company) {
      throw new NotFoundException();
    }

    const companyMember = await this.companyMembersService.findCompanyMember(
      company.id,
      userId,
    );

    if (!companyMember) {
      throw new NotFoundException();
    }

    return this.companyMembersService.delete(companyMember.id);
  }

  async create(dto: CreateUserDto): Promise<User> {
    const { email, name, password } = dto;
    const user = await this.userRepository.findOneByEmail(email);

    if (user) {
      throw new HttpException('USER ALREADY EXISTS', HttpStatus.NOT_FOUND);
    }

    const hash = await bcrypt.hash(password, HASH_SALT);

    Logger.log('POST:/users -> user have been created');
    return this.userRepository.create(email, name, hash);
  }

  async update(id: number, dto: UpdateUserDto): Promise<User | null> {
    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, HASH_SALT);
    }

    const res = await this.userRepository.update(id, dto);
    if (!res) {
      throw new NotFoundException();
    }

    Logger.log(`UPDATE:/users -> user with ID:${id} have been updated`);
    return res;
  }

  async delete(id: number, email: string): Promise<void> {
    const user = await this.userRepository.findOneByEmail(email);

    if (id !== user?.id) {
      throw new HttpException(
        'USER ONLY CAN TO DELETE THEIR OWN PROFILE',
        HttpStatus.NOT_FOUND,
      );
    }

    Logger.log(`DELETE:/users -> user with ID:${id} have been deleted`);
    return this.userRepository.delete(id);
  }
}
