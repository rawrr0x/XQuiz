import {
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RequestRepository } from './request.repository';
import { CreateRequestDto } from './dto/create-request.dto';
import { UsersService } from '../users/users.service';
import { CompaniesService } from '../companies/companies.service';
import { CompanyMembersService } from '../company-members/company-members.service';
import { PaginationDto } from 'src/common/utils/pagination/pagination.dto';

@Injectable()
export class RequestService {
  constructor(
    private readonly requestRepository: RequestRepository,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
    @Inject(forwardRef(() => CompaniesService))
    private readonly companiesService: CompaniesService,
    private readonly companyMembersService: CompanyMembersService,
  ) {}

  async findOneById(id: number) {
    return this.requestRepository.findOneById(id);
  }

  async findCompanyRequests(companyId: number, paginationDto: PaginationDto) {
    return this.requestRepository.findCompanyRequests(companyId, paginationDto);
  }

  async findUserRequests(userId: number, paginationDto: PaginationDto) {
    return this.requestRepository.findUserRequests(userId, paginationDto);
  }

  async create(dto: CreateRequestDto, userId: number, companyId: number) {
    const user = await this.usersService.findById(userId);
    const company = await this.companiesService.findOneById(companyId, userId);

    if (!company || !user) {
      throw new NotFoundException();
    }

    const existingMember = await this.companyMembersService.findCompanyMember(
      company.id,
      user.id,
    );

    if (existingMember) {
      throw new ConflictException('User already joined company');
    }

    const existingRequest = await this.requestRepository.findExistingRequest(
      company.id,
      user.id,
    );

    if (existingRequest) {
      throw new ConflictException('Invite already exists');
    }

    return this.requestRepository.create(dto, userId, companyId);
  }

  async delete(id: number) {
    return this.requestRepository.delete(id);
  }
}
