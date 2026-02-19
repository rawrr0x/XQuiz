import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/common/base.repository';
import { Request } from './request.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class RequestRepository extends BaseRepository<Request> {
  constructor(
    @InjectRepository(Request) requestRepository: Repository<Request>,
  ) {
    super(requestRepository);
  }
}
