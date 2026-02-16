import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { UserRepository } from './users.repository';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';
import { PaginationDto } from 'src/common/pagination/pagination.dto';
import { PaginatedResult } from 'src/common/pagination/paginated-result.interface';
import { HASH_SALT } from 'src/common/constants';
import { CompanyRepository } from '../companies/company.repository';
import { UserInfoResponce } from 'src/common/interfaces/user-info-responce.interface';

@Injectable()
export class UsersService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly companyRepository: CompanyRepository,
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
      throw new HttpException('NOT FOUND', HttpStatus.NOT_FOUND);
    }
    Logger.log(`GET:/users/${id} -> user with ID:${id} have been received`);
    return res;
  }

  async getUserInfo(email: string): Promise<UserInfoResponce> {
    const user = await this.userRepository.findOneByEmail(email);

    if (!user) {
      throw new HttpException('USER DOESN`T EXIST', HttpStatus.NOT_FOUND);
    }

    const companies = await this.companyRepository.findByUser(user.id);

    return {
      user: user,
      companies: companies,
    };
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
      throw new HttpException('NOT FOUND', HttpStatus.NOT_FOUND);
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
