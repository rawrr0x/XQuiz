import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { JwtPayload } from 'src/common/interfaces/jwt-payload.interface';
import { UserRepository } from 'src/modules/users/users.repository';
import { Request } from 'express';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private readonly userRepository: UserRepository) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request): string => {
          return String(request.cookies.accessToken);
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: String(process.env.JWT_ACCESS_SECRET_KEY),
    });
  }

  async validate(payload: JwtPayload): Promise<string | null> {
    const email = payload.email;
    const user = await this.userRepository.findOneByEmail(email);

    if (!user) {
      return null;
    }

    return payload.email;
  }
}
