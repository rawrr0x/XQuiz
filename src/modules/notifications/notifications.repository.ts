import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../common/base.repository';
import { Notification } from './notification.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginationDto } from '../../common/utils/pagination/pagination.dto';
import { Pagination } from '../../common/utils/pagination/pagination.util';

@Injectable()
export class NotificationRepository extends BaseRepository<Notification> {
  constructor(
    @InjectRepository(Notification)
    notificationRepository: Repository<Notification>,
  ) {
    super(notificationRepository);
  }

  async findUserNotification(notificationId: number, userId: number) {
    const notification = await this.repository.findOne({
      where: {
        id: notificationId,
        userId,
      },
    });

    return notification;
  }

  async findUserNotifications(userId: number, paginationDto: PaginationDto) {
    const pagination = new Pagination<Notification>(paginationDto);

    const [data, total] = await this.repository.findAndCount({
      where: { userId },
      take: Number(pagination.limit),
      skip: Number(pagination.offset()),
    });

    return pagination.result(total, data);
  }

  async create(userId: number, message: string) {
    const notification = this.repository.create({ userId, message });
    return this.repository.save(notification);
  }

  async markAsRead(notificationId: number) {
    await this.repository.update(notificationId, { isRead: true });
    return this.repository.findOne({
      where: { id: notificationId },
    });
  }
}
