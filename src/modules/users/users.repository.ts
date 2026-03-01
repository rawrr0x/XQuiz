import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '../../common/base.repository';
import { User } from './user.entity';
import { Repository } from 'typeorm';
import { Injectable, NotFoundException } from '@nestjs/common';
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
  ) {
    const user = await this.findOneById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updatedAttemptsAmount = user.attemptsAmount + 1;
    let updatedOverallScore = user.overallScore;

    if (updatedAttemptsAmount === 1) {
      const currentAnswersAmount = user.answersAmount + answers;
      const currentRightAnswersAmount = user.rightAnswersAmount + rightAnswers;
      updatedOverallScore = currentRightAnswersAmount / currentAnswersAmount;

      await this.repository.update(user.id, {
        answersAmount: currentAnswersAmount,
        rightAnswersAmount: currentRightAnswersAmount,
        attemptsAmount: updatedAttemptsAmount,
        overallScore: updatedOverallScore,
      });

      return user.overallScore;
    }

    updatedOverallScore =
      (user.rightAnswersAmount + rightAnswers) / (user.answersAmount + answers);

    const currentAnswersAmount = user.answersAmount + answers;
    const currentRightAnswersAmount = user.rightAnswersAmount + rightAnswers;

    await this.repository.update(user.id, {
      answersAmount: currentAnswersAmount,
      rightAnswersAmount: currentRightAnswersAmount,
      attemptsAmount: updatedAttemptsAmount,
      overallScore: updatedOverallScore,
    });

    return user.overallScore;
  }
}
