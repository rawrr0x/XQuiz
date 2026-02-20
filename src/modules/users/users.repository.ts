import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '../../common/base.repository';
import { User } from './user.entity';
import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role } from 'src/common/enums/role.enum';

@Injectable()
export class UserRepository extends BaseRepository<User> {
  constructor(@InjectRepository(User) userRepository: Repository<User>) {
    super(userRepository);
  }

  async findOneByEmail(email: string): Promise<User | null> {
    return this.repository.findOneBy({ email });
  }

  async create(email: string, name: string, password: string): Promise<User> {
    const user = this.repository.create({
      email: email,
      name: name,
      password: password,
<<<<<<< BE-8-company-crud
      role: Role.USER,
=======
>>>>>>> develop
    });
    return this.repository.save(user);
  }

  async createByAuth0(email: string) {
    const user = this.repository.create({
      email: email,
<<<<<<< BE-8-company-crud
      role: Role.USER,
=======
>>>>>>> develop
    });
    return this.repository.save(user);
  }

  async update(id: number, dto: UpdateUserDto): Promise<User | null> {
    await this.repository.update(id, dto);
    return this.findOneById(id);
  }
}
