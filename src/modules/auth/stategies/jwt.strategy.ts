import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtPayload } from '../../../common/interfaces/jwt-payload.interface';
import { UserRepository } from '../../../modules/users/users.repository';
import { Request } from 'express';
import { ConfigService } from '@nestjs/config';
import { User } from '../../../modules/users/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request): string => {
          return String(request.cookies.accessToken);
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_ACCESS_SECRET_KEY'),
    });
  }

  async validate(payload: JwtPayload): Promise<User> {
    const email = payload.email;
    const user = await this.userRepository.findOneByEmail(email);

    if (!user) {
      throw new UnauthorizedException();
    }

    return user;
  }
}
