import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { UserRepository } from './users.repository';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly userRepository: UserRepository) {}

  async findAll(): Promise<User[]> {
    Logger.log('GET:/users -> all users have been received');
    return this.userRepository.findAll();
  }

  async findById(id: number): Promise<User | null> {
    const res = await this.userRepository.findOneById(id);
    if (!res) {
      Logger.error(NotFoundException);
    }
    Logger.log(`GET:/users/${id} -> user with ID:${id} have been received`);
    return res;
  }

  async create(dto: CreateUserDto) {
    return this.userRepository.create(dto);
  }

  async update(id: number, dto: UpdateUserDto): Promise<User | null> {
    return this.userRepository.update(id, dto);
  }

  async delete(id: number): Promise<void> {
    return this.userRepository.delete(id);
  }

  //ADD TESTING
}
