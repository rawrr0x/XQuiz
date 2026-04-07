import { Injectable } from '@nestjs/common';
import { NotificationRepository } from './notifications.repository';
import { NotificationsGateway } from './notifications.gateway';
import { PaginationDto } from '../../common/utils/pagination/pagination.dto';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
    private readonly notificationsGateway: NotificationsGateway,
  ) {}

  async findUserNotification(notificationId: number, userId: number) {
    const notification = await this.notificationRepository.findUserNotification(
      notificationId,
      userId,
    );

    return notification;
  }

  async findUserNotifications(userId: number, paginationDto: PaginationDto) {
    return this.notificationRepository.findUserNotifications(
      userId,
      paginationDto,
    );
  }

  async create(userId: number, message: string) {
    this.notificationsGateway.sendMessageToClient(
      userId,
      'notification',
      message,
    );
    return this.notificationRepository.create(userId, message);
  }

  async markAsRead(notificationId: number) {
    return this.notificationRepository.markAsRead(notificationId);
  }

  async sendNotificationToCompany(companyId: number, message: string) {
    return this.notificationsGateway.sendMessageToCompany(
      companyId,
      'notification',
      message,
    );
  }
}
