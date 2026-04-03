import { forwardRef, Inject, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { UsersService } from '../users/users.service';
import { SocketClientData } from '../../common/interfaces/socket-client-data.interface';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
})
export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private userSockets = new Map<number, Set<string>>();

  constructor(
    private readonly jwtService: JwtService,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
  ) {}

  extractTokenFromCookies(client: Socket) {
    interface JwtToken {
      type: string;
      token: string;
    }

    const cookies = client.handshake.headers.cookie;

    if (!cookies) {
      return null;
    }

    const tokens: JwtToken[] = [];

    const splitedTokens = cookies.split('; ');

    splitedTokens.forEach((token) => {
      const splitedToken = token.split('=');

      const correctToken: JwtToken = {
        type: splitedToken[0],
        token: splitedToken[1],
      };

      tokens.push(correctToken);
    });

    const accessToken = tokens.find(
      (token) => token.type === 'accessToken',
    )?.token;

    return accessToken;
  }

  async handleConnection(client: Socket) {
    try {
      const accessToken = this.extractTokenFromCookies(client);

      if (!accessToken) {
        return client.disconnect();
      }

      const payload: JwtPayload = await this.jwtService.verifyAsync(
        accessToken,
        {
          secret: process.env.JWT_ACCESS_SECRET_KEY,
        },
      );

      const user = await this.usersService.findByEmail(payload.email);

      if (!user) {
        return client.disconnect();
      }

      if (!this.userSockets.has(user.id)) {
        this.userSockets.set(user.id, new Set());
      }

      this.userSockets.get(user.id)?.add(client.id);

      client.data = {
        userId: user.id,
        email: user.email,
      };

      await this.joinCompaniesRooms(client);

      Logger.log(`${user.email} connected`);
    } catch (error) {
      Logger.error(`Connection error for ${client.id}:`, error);
      client.disconnect();
    }
  }

  sendMessageToClient(userId: number, event: string, message: string) {
    const socketIds = this.userSockets.get(userId);

    if (socketIds && socketIds.size > 0) {
      socketIds.forEach((socketId) => {
        this.server.to(socketId).emit(event, message);
      });
    }
  }

  async joinCompaniesRooms(client: Socket) {
    const { userId } = client.data as SocketClientData;

    const memberships = await this.usersService.findAllUserMemberships(userId);

    for (const membership of memberships) {
      await client.join(`company:${membership.companyId}`);
    }
  }

  sendMessageToCompany(companyId: number, event: string, message: string) {
    const room = `company:${companyId}`;
    this.server.to(room).emit(event, message);
  }

  handleDisconnect(client: Socket) {
    const { userId } = client.data as SocketClientData;

    if (userId && this.userSockets.has(userId)) {
      this.userSockets.get(userId)?.delete(client.id);
    }

    if (this.userSockets.get(userId)?.size === 0) {
      this.userSockets.delete(userId);
    }

    Logger.log('User disconnected', client.id);
  }
}
