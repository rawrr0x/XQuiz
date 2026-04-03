import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../common/base.repository';
import { Request } from './request.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRequestDto } from './dto/create-request.dto';
import { Pagination } from '../../common/utils/pagination/pagination.util';
import { PaginationDto } from '../../common/utils/pagination/pagination.dto';
import { PaginatedResult } from '../../common/utils/pagination/paginated-result.interface';

@Injectable()
export class RequestRepository extends BaseRepository<Request> {
  constructor(
    @InjectRepository(Request) requestRepository: Repository<Request>,
  ) {
    super(requestRepository);
  }

  async findExistingRequest(companyId: number, userId: number) {
    return this.repository.findOne({
      where: {
        companyId,
        userId,
      },
    });
  }

  async findCompanyRequests(
    companyId: number,
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<Request[]>> {
    const pagination = new Pagination<Request>(paginationDto);

    const [data, total] = await this.repository.findAndCount({
      where: { companyId },
      take: Number(pagination.limit),
      skip: Number(pagination.offset()),
    });

    return pagination.result(total, data);
  }

  async findUserRequests(
    userId: number,
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<Request[]>> {
    const pagination = new Pagination<Request>(paginationDto);

    const [data, total] = await this.repository.findAndCount({
      where: { userId },
      take: Number(pagination.limit),
      skip: Number(pagination.offset()),
    });

    return pagination.result(total, data);
  }

  async create(dto: CreateRequestDto, userId: number, companyId: number) {
    const request = this.repository.create({ ...dto, userId, companyId });
    return this.repository.save(request);
  }
}
