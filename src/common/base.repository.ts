import { FindOptionsWhere, Repository } from 'typeorm';
import { BaseEntity } from './base.entity';
import { PaginationDto } from './pagination/pagination.dto';
import { PaginatedResult } from './pagination/paginated-result.interface';

export abstract class BaseRepository<T extends BaseEntity> {
  constructor(protected readonly repository: Repository<T>) {}

  async findAll(paginationDto: PaginationDto): Promise<PaginatedResult<T[]>> {
    const { limit = 10, page = 1 } = paginationDto;
    const offset = limit * page - limit;
    const [data, total] = await this.repository.findAndCount({
      take: Number(limit),
      skip: Number(offset),
    });

    return {
      data,
      total,
      limit,
      page,
      offset,
      totalPages: Math.ceil(total / limit),
      hasNext: page < total / limit,
      hasPrev: page > 1,
    };
  }

  async findOneById(id: number): Promise<T | null> {
    return this.repository.findOneBy({ id } as FindOptionsWhere<T>);
  }

  async delete(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}
