import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/common/base.repository';
import { Company } from './company.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';

@Injectable()
export class CompanyRepository extends BaseRepository<Company> {
  constructor(
    @InjectRepository(Company) companyRepository: Repository<Company>,
  ) {
    super(companyRepository);
  }

  async findByOwner(id: number) {
    return this.repository.find({
      where: { ownerId: id },
      relations: ['owner'],
    });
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
