import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CompanyRepository } from './company.repository';
import { PaginationDto } from 'src/common/utils/pagination/pagination.dto';
import { PaginatedResult } from 'src/common/utils/pagination/paginated-result.interface';
import { Company } from './company.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UserRepository } from '../users/users.repository';
import { Role } from 'src/common/enums/role.enum';
import { DataSource } from 'typeorm';

@Injectable()
export class CompaniesService {
  constructor(
    private readonly companyRepository: CompanyRepository,
    private readonly userRepository: UserRepository,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<Company[]>> {
    return await this.companyRepository.findAll(paginationDto);
  }

  async findOneById(id: number): Promise<Company | null> {
    const res = await this.companyRepository.findOneById(id);

    if (!res) {
      throw new HttpException('NOT FOUND', HttpStatus.NOT_FOUND);
    }

    return res;
  }

  async findByUser(email: string) {
    const user = await this.userRepository.findOneByEmail(email);

    if (!user) {
      throw new HttpException('USER NOT FOUND', HttpStatus.NOT_FOUND);
    }

    return this.companyRepository.findByUser(user.id);
  }

  async create(email: string, dto: CreateCompanyDto) {
    return this.dataSource.transaction(async (manager) => {
      const user = await this.userRepository.findOneByEmail(email);

      if (!user) {
        throw new HttpException('USER NOT FOUND', HttpStatus.NOT_FOUND);
      }

      const company = await this.companyRepository.create(dto);
      company.owner = user;
      company.ownerId = user.id;
      await manager.save(company);

      user.role = Role.OWNER;
      await manager.save(user);

      return company;
    });
  }

  async delete(id: number) {
    const company = await this.companyRepository.findOneById(id);

    if (!company) {
      throw new HttpException('COMPANY NOT FOUND', HttpStatus.NOT_FOUND);
    }

    return this.companyRepository.delete(id);
  }
}
