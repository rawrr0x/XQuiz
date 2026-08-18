import {
  forwardRef,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { UserRepository } from './users.repository';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';
import { PaginationDto } from '../../common/utils/pagination/pagination.dto';
import { PaginatedResult } from '../../common/utils/pagination/paginated-result.interface';
import { HASH_SALT } from '../../common/constants';
import { InviteService } from '../invites/invite.service';
import { CompanyMembersService } from '../company-members/company-members.service';
import { CompaniesService } from '../companies/companies.service';
import { Status } from '../../common/enums/status.enum';
import { DataSource } from 'typeorm';
import { RequestService } from '../requests/request.service';
import { CreateRequestDto } from '../requests/dto/create-request.dto';
import { QuizAttemptsService } from '../quizzes/quiz-attempts/quiz-attempts.service';
import { Period } from '../../common/enums/period.enum';
import { QuizzesService } from '../quizzes/quizzes.service';
import { NotificationsService } from '../notifications/notifications.service';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class UsersService {
  constructor(
    private readonly userRepository: UserRepository,
    @Inject(forwardRef(() => InviteService))
    private readonly inviteService: InviteService,
    @Inject(forwardRef(() => RequestService))
    private readonly requestService: RequestService,
    @Inject(forwardRef(() => CompaniesService))
    private readonly companiesService: CompaniesService,
    @Inject(forwardRef(() => QuizzesService))
    private readonly quizzesService: QuizzesService,
    @Inject(forwardRef(() => NotificationsService))
    private readonly notificationsService: NotificationsService,
    private readonly companyMembersService: CompanyMembersService,
    private readonly quizAttemptsService: QuizAttemptsService,
    private readonly dataSource: DataSource,
  ) {}
  async findAll(
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<User[]>> {
    Logger.log('GET:/users -> all users have been received');
    return this.userRepository.findAll(paginationDto);
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async notifyInactiveUsers() {
    const users = await this.userRepository.findInactiveUsers();

    for (const user of users) {
      const notification = await this.notificationsService.create(
        user.id,
        'You haven`t comleted any quizzes for 24 hours',
      );
    }
  }

  async findById(id: number): Promise<User | null> {
    const res = await this.userRepository.findOneById(id);
    if (!res) {
      throw new NotFoundException();
    }

    Logger.log(`GET:/users/${id} -> user with ID:${id} have been received`);
    return res;
  }

  async findByEmail(email: string) {
    return this.userRepository.findOneByEmail(email);
  }

  async findUserInvites(id: number, paginationDto: PaginationDto) {
    return this.inviteService.findUserInvites(id, paginationDto);
  }

  async findUserRequests(id: number, paginationDto: PaginationDto) {
    return this.requestService.findUserRequests(id, paginationDto);
  }

  async findMemberships(id: number, paginationDto: PaginationDto) {
    const user = await this.userRepository.findOneById(id);

    if (!user) {
      throw new NotFoundException();
    }

    return this.companyMembersService.findUserMemberships(id, paginationDto);
  }

  async findAllUserMemberships(userId: number) {
    return this.companyMembersService.findAllUserMemberships(userId);
  }

  async findOwnCompanies(id: number, paginationDto: PaginationDto) {
    const user = await this.userRepository.findOneById(id);

    if (!user) {
      throw new NotFoundException();
    }

    return this.companiesService.findUserCompanies(id, paginationDto);
  }

  async findUserOverallScore(userId: number) {
    const user = await this.userRepository.findOneById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.overallScore;
  }

  async findUserQuizAnalyticsByPeriod(userId: number, period: Period) {
    return this.quizzesService.findUserAverageScoresByPeriod(userId, period);
  }

  async findUserLastCompletions(userId: number, paginationDto: PaginationDto) {
    return this.quizzesService.findUserLastCompletions(userId, paginationDto);
  }

  async findAllUserAttemptsToExport(userId: number) {
    return this.quizAttemptsService.findAllUserAttemptsToExport(userId);
  }

  async findUserNotification(userId: number, notificationId: number) {
    const notification = await this.notificationsService.findUserNotification(
      notificationId,
      userId,
    );

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (!notification.isRead) {
      return this.notificationsService.markAsRead(notificationId);
    }

    return notification;
  }

  async findUserNotifications(userId: number, paginationDto: PaginationDto) {
    return this.notificationsService.findUserNotifications(
      userId,
      paginationDto,
    );
  }

  async markNotificationAsRead(notificationId: number) {
    return this.notificationsService.markAsRead(notificationId);
  }

  async createRequest(
    userId: number,
    dto: CreateRequestDto,
    companyId: number,
  ) {
    return this.requestService.create(dto, userId, companyId);
  }

  async acceptInvite(id: number, inviteId: number) {
    const invite = await this.inviteService.findOneById(inviteId);

    if (!invite || invite.status !== Status.PENDING) {
      throw new NotFoundException();
    }

    const { userId, companyId } = invite;

    if (userId !== id) {
      throw new NotFoundException();
    }

    return await this.dataSource.transaction(async () => {
      const companyMember = await this.companyMembersService.create(
        userId,
        companyId,
      );

      await this.inviteService.delete(invite.id);

      return companyMember;
    });
  }

  async declineInvite(id: number, inviteId: number) {
    const invite = await this.inviteService.findOneById(inviteId);

    if (!invite || invite.status !== Status.PENDING) {
      throw new NotFoundException();
    }

    const { userId } = invite;

    if (userId !== id) {
      throw new NotFoundException();
    }

    return this.inviteService.delete(invite.id);
  }

  async leaveCompany(userId: number, companyId: number) {
    const company = await this.companiesService.findOneById(companyId, userId);

    if (!company) {
      throw new NotFoundException();
    }

    const companyMember = await this.companyMembersService.findCompanyMember(
      company.id,
      userId,
    );

    if (!companyMember) {
      throw new NotFoundException();
    }

    return this.companyMembersService.delete(companyMember.id);
  }

  async create(dto: CreateUserDto): Promise<User> {
    const { email, name, password } = dto;
    const user = await this.userRepository.findOneByEmail(email);

    if (user) {
      throw new HttpException('USER ALREADY EXISTS', HttpStatus.NOT_FOUND);
    }

    const hash = await bcrypt.hash(password, HASH_SALT);

    const createdUser = await this.userRepository.create(email, name, hash);

    Logger.log('POST:/users -> user have been created');
    return createdUser;
  }

  async update(id: number, dto: UpdateUserDto): Promise<User | null> {
    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, HASH_SALT);
    }

    const res = await this.userRepository.update(id, dto);
    if (!res) {
      throw new NotFoundException();
    }

    Logger.log(`UPDATE:/users -> user with ID:${id} have been updated`);
    return res;
  }

  async updateUserOverallScore(
    userId: number,
    answers: number,
    rightAnswers: number,
    completedAt: Date,
  ) {
    const user = await this.userRepository.updateUserOverallScore(
      userId,
      answers,
      rightAnswers,
      completedAt,
    );

    return user;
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
