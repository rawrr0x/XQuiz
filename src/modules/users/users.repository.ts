import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '../../common/base.repository';
import { User } from './user.entity';
import { LessThan, Repository } from 'typeorm';
import { Injectable, NotFoundException } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role } from '../../common/enums/role.enum';

@Injectable()
export class UserRepository extends BaseRepository<User> {
  constructor(@InjectRepository(User) userRepository: Repository<User>) {
    super(userRepository);
  }

  async findOneByEmail(email: string): Promise<User | null> {
    return this.repository.findOneBy({ email });
  }

  async findInactiveUsers() {
    const currentDate = new Date();
    currentDate.setDate(currentDate.getDate() - 1);
    currentDate.setHours(0, 0, 0, 0);

    const users = await this.repository.find({
      where: { lastAttemptDate: LessThan(currentDate) },
    });

    return users;
  }

  async create(email: string, name: string, password: string): Promise<User> {
    const user = this.repository.create({
      email: email,
      name: name,
      password: password,
      role: Role.USER,
    });
    return this.repository.save(user);
  }

  async createByAuth0(email: string) {
    const user = this.repository.create({
      email: email,
      role: Role.USER,
    });
    return this.repository.save(user);
  }

  async update(id: number, dto: UpdateUserDto): Promise<User | null> {
    await this.repository.update(id, dto);
    return this.findOneById(id);
  }

  async updateUserOverallScore(
    userId: number,
    answers: number,
    rightAnswers: number,
    completedAt: Date,
  ) {
    const user = await this.findOneById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updatedAttemptsAmount = user.attemptsAmount + 1;

    const updatedOverallScore =
      (user.rightAnswersAmount + rightAnswers) / (user.answersAmount + answers);

    const currentAnswersAmount = user.answersAmount + answers;
    const currentRightAnswersAmount = user.rightAnswersAmount + rightAnswers;

    await this.repository.update(user.id, {
      answersAmount: currentAnswersAmount,
      rightAnswersAmount: currentRightAnswersAmount,
      attemptsAmount: updatedAttemptsAmount,
      overallScore: updatedOverallScore,
      lastAttemptDate: completedAt,
    });

    return this.findOneById(user.id);
  }
}
