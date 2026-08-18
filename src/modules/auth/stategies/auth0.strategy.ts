import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { passportJwtSecret } from 'jwks-rsa';
import { UserRepository } from '../../../modules/users/users.repository';
import { Auth0JwtPayload } from '../../../common/interfaces/auth0-jwt-payload.interface';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class Auth0Strategy extends PassportStrategy(Strategy, 'auth0') {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly configService: ConfigService,
  ) {
    super({
      secretOrKeyProvider: passportJwtSecret({
        cache: true,
        rateLimit: true,
        jwksRequestsPerMinute: 5,
        jwksUri: `${configService.getOrThrow<string>('AUTH0_ISSUER_URL')}.well-known/jwks.json`,
      }),

      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      audience: configService.getOrThrow<string>('AUTH0_AUDIENCE'),
      issuer: `${configService.getOrThrow<string>('AUTH0_ISSUER_URL')}`,
      algorithms: ['RS256'],
    });
  }

  async validate(payload: Auth0JwtPayload): Promise<string> {
    const user = await this.userRepository.findOneByEmail(payload.email);

    if (!user) {
      await this.userRepository.createByAuth0(payload.email);
    }

    return String(payload.email);
  }
}
