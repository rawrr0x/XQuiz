import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CompanyRepository } from './company.repository';
import { PaginationDto } from '../../common/utils/pagination/pagination.dto';
import { PaginatedResult } from '../../common/utils/pagination/paginated-result.interface';
import { Company } from './company.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { DataSource } from 'typeorm';
import { User } from '../users/user.entity';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { InviteService } from '../invites/invite.service';
import { CreateInviteDto } from '../invites/dto/create-invite.dto';
import { CompanyMembersService } from '../company-members/company-members.service';
import { RequestService } from '../requests/request.service';
import { Status } from '../../common/enums/status.enum';
import { UsersService } from '../users/users.service';
import { CompanyRole } from '../../common/enums/company-role.enum';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import { QuizAttemptsService } from '../quizzes/quiz-attempts/quiz-attempts.service';
import { QuizzesService } from '../quizzes/quizzes.service';
import { Period } from '../../common/enums/period.enum';

@Injectable()
export class CompaniesService {
  constructor(
    private readonly companyRepository: CompanyRepository,
    @Inject(forwardRef(() => InviteService))
    private readonly inviteService: InviteService,
    @Inject(forwardRef(() => RequestService))
    private readonly requestService: RequestService,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
    @Inject(forwardRef(() => QuizzesService))
    private readonly quizzesService: QuizzesService,
    private readonly companyMembersService: CompanyMembersService,
    private readonly quizAttemptsService: QuizAttemptsService,
    private readonly dataSource: DataSource,
    @Inject(CACHE_MANAGER)
    private readonly cache: Cache,
  ) {}

  async findAll(
    paginationDto: PaginationDto,
    userId: number,
  ): Promise<PaginatedResult<Company[]>> {
    return this.companyRepository.findAllFiltered(paginationDto, userId);
  }

  async findOneById(id: number, userId: number): Promise<Company | null> {
    const company = await this.companyRepository.findOneById(id);

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    if (!company.visible) {
      const companyMember = await this.companyMembersService.findCompanyMember(
        id,
        userId,
      );

      if (!companyMember) {
        if (userId !== company.ownerId)
          throw new NotFoundException('Company not found');
      }
    }

    return company;
  }

  async findUserCompanies(userId: number, paginationDto: PaginationDto) {
    return this.companyRepository.findUserCompanies(userId, paginationDto);
  }

  async findMembers(id: number, paginationDto: PaginationDto) {
    const company = await this.companyRepository.findOneById(id);

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return this.companyMembersService.findCompanyMembers(id, paginationDto);
  }

  async findMemberQuizAnalyticsByPeriod(memberId: number, period: Period) {
    return this.quizzesService.findMemberAverageScoresByPeriod(
      memberId,
      period,
    );
  }

  async findMembersAnalyticsByPeriod(
    companyId: number,
    period: Period,
    paginationDto: PaginationDto,
  ) {
    return this.companyMembersService.findMembersAnalyticsByCompany(
      companyId,
      period,
      paginationDto,
    );
  }

  async findMembersLastCompletions(
    companyId: number,
    paginationDto: PaginationDto,
  ) {
    return this.companyMembersService.findMembersLastCompletions(
      companyId,
      paginationDto,
    );
  }

  async findAdmins(id: number, paginationDto: PaginationDto) {
    const company = await this.companyRepository.findOneById(id);

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return this.companyMembersService.findCompanyAdmins(id, paginationDto);
  }

  async findAllCompanyAttemptsToExport(companyId: number) {
    return this.quizAttemptsService.findAllCompanyAttemptsToExport(companyId);
  }

  async findRequests(id: number, paginationDto: PaginationDto) {
    return this.requestService.findCompanyRequests(id, paginationDto);
  }

  async findInvites(id: number, paginationDto: PaginationDto) {
    return this.inviteService.findCompanyInvites(id, paginationDto);
  }

  async inviteUser(dto: CreateInviteDto, companyId: number, ownerId: number) {
    return this.inviteService.create(dto, companyId, ownerId);
  }

  async cancelInvite(inviteId: number) {
    const invite = await this.inviteService.findOneById(inviteId);

    if (!invite) {
      throw new NotFoundException('Invite not found');
    }

    return this.inviteService.delete(inviteId);
  }

  async setAdminRole(companyId: number, userId: number) {
    const member = await this.companyMembersService.findCompanyMember(
      companyId,
      userId,
    );

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    return this.companyMembersService.setMemberRole(member, CompanyRole.ADMIN);
  }

  async removeAdminRole(companyId: number, userId: number) {
    const member = await this.companyMembersService.findCompanyMember(
      companyId,
      userId,
    );

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    return this.companyMembersService.setMemberRole(member, CompanyRole.MEMBER);
  }

  async deleteMember(companyId: number, userId: number) {
    const company = await this.companyRepository.findOneById(companyId);

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const companyMember = await this.companyMembersService.findCompanyMember(
      companyId,
      userId,
    );

    if (!companyMember) {
      throw new NotFoundException('Member not found');
    }

    return this.companyMembersService.delete(companyMember.id);
  }

  async acceptRequest(requestId: number, id: number) {
    const request = await this.requestService.findOneById(requestId);

    if (!request || request.status !== Status.PENDING) {
      throw new NotFoundException('Request not found');
    }

    const { userId, companyId } = request;

    if (companyId !== id) {
      throw new NotFoundException('Company not found');
    }

    return this.dataSource.transaction(async () => {
      const companyMember = await this.companyMembersService.create(userId, id);

      await this.requestService.delete(request.id);

      return companyMember;
    });
  }

  async declineRequest(requestId: number) {
    const request = await this.requestService.findOneById(requestId);

    if (!request || request.status !== Status.PENDING) {
      throw new NotFoundException('Request not found');
    }

    return this.requestService.delete(request.id);
  }

  async create(user: User, dto: CreateCompanyDto) {
    return this.companyRepository.create(dto, user.id);
  }

  async update(dto: UpdateCompanyDto, id: number) {
    const company = await this.companyRepository.findOneById(id);
    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return this.companyRepository.update(id, dto);
  }

  async delete(id: number) {
    const company = await this.companyRepository.findOneById(id);

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return this.companyRepository.delete(id);
  }
}
