import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CompanyRepository } from './company.repository';
import { PaginationDto } from 'src/common/utils/pagination/pagination.dto';
import { PaginatedResult } from 'src/common/utils/pagination/paginated-result.interface';
import { Company } from './company.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UserRepository } from '../users/users.repository';
import { Role } from 'src/common/enums/role.enum';
import { DataSource } from 'typeorm';
import { User } from '../users/user.entity';
import { UpdateCompanyDto } from './dto/update-company.dto';

@Injectable()
export class CompaniesService {
  constructor(
    private readonly companyRepository: CompanyRepository,
    private readonly userRepository: UserRepository,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(
    paginationDto: PaginationDto,
    userId: number,
  ): Promise<PaginatedResult<Company[]>> {
    const companies = await this.companyRepository.findAll(paginationDto);

    for (let i = 0; i < companies.data.length; i++) {
      if (!companies.data[i].visible && companies.data[i].ownerId !== userId) {
        companies.data.splice(i, 1);
      }
    }

    return companies;
  }

  async findOneById(id: number, userId: number): Promise<Company | null> {
    const res = await this.companyRepository.findOneById(id);

    if (!res) {
      throw new HttpException('NOT FOUND', HttpStatus.NOT_FOUND);
    }

    if (!res.visible) {
      if (res.ownerId !== userId) {
        throw new HttpException('NOT FOUND', HttpStatus.NOT_FOUND);
      }
    }

    return res;
  }

  async findByUser(email: string) {
    const user = await this.userRepository.findOneByEmail(email);

    if (!user) {
      throw new HttpException('USER NOT FOUND', HttpStatus.NOT_FOUND);
    }

    return this.companyRepository.findByOwner(user.id);
  }

  async create(user: User, dto: CreateCompanyDto) {
    return this.dataSource.transaction(async (manager) => {
      const company = await this.companyRepository.create(dto, user.id);
      company.owner = user;
      await manager.save(company);

      user.role = Role.OWNER;
      await manager.save(user);

      const { owner, ...createdCompany } = company;

      return createdCompany;
    });
  }

  async update(userId: number, dto: UpdateCompanyDto, id: number) {
    const company = await this.companyRepository.findOneById(id);
    if (!company) {
      throw new HttpException('COMPANY NOT FOUND', HttpStatus.NOT_FOUND);
    }

    if (userId !== company.ownerId) {
      throw new HttpException(
        'ONLY OWNER CAN UPDATE COMPANY',
        HttpStatus.CONFLICT,
      );
    }

    return this.companyRepository.update(id, dto);
  }

  async delete(id: number, userId: number) {
    const company = await this.companyRepository.findOneById(id);

    if (!company) {
      throw new HttpException('COMPANY NOT FOUND', HttpStatus.NOT_FOUND);
    }

    if (userId !== company.ownerId) {
      throw new HttpException(
        'ONLY OWNER CAN UPDATE COMPANY',
        HttpStatus.CONFLICT,
      );
    }

    return this.companyRepository.delete(id);
  }
}
