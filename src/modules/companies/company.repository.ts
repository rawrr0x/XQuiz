import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../common/base.repository';
import { Company } from './company.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { Pagination } from '../../common/utils/pagination/pagination.util';
import { PaginationDto } from '../../common/utils/pagination/pagination.dto';

@Injectable()
export class CompanyRepository extends BaseRepository<Company> {
  constructor(
    @InjectRepository(Company) companyRepository: Repository<Company>,
  ) {
    super(companyRepository);
  }

  async findAllFiltered(paginationDto: PaginationDto, ownerId: number) {
    const pagination = new Pagination<Company>(paginationDto);

    const query = this.repository
      .createQueryBuilder('company')
      .leftJoin('company_member', 'cm', 'cm.companyId = company.id')
      .where('company.visible = :visible', { visible: true })
      .orWhere('company.ownerId = :ownerId', { ownerId })
      .orWhere('cm.userId = :userId', { userId: ownerId })
      .skip(pagination.offset())
      .take(pagination.limit);

    const [data, total] = await query.getManyAndCount();

    return pagination.result(total, data);
  }

  async findUserCompanies(userId: number, paginationDto: PaginationDto) {
    const pagination = new Pagination<Company>(paginationDto);

    const [data, total] = await this.repository.findAndCount({
      where: { ownerId: userId },
      take: Number(pagination.limit),
      skip: Number(pagination.offset()),
    });

    return pagination.result(total, data);
  }

  async create(dto: CreateCompanyDto, ownerId: number): Promise<Company> {
    const company = this.repository.create({ ...dto, ownerId: ownerId });
    return this.repository.save(company);
  }

  async update(id: number, dto: UpdateCompanyDto): Promise<Company | null> {
    await this.repository.update(id, dto);
    return this.findOneById(id);
  }
}
