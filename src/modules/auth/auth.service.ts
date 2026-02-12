import {
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { UserRepository } from '../users/users.repository';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { AuthResult } from 'src/common/interfaces/auth-result.interface';
import { JwtPayload } from 'src/common/interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UsersService,
    private readonly userRepository: UserRepository,
  ) {}

  async generateTokens(email: string): Promise<AuthResult> {
    return {
      accessToken: await this.jwtService.signAsync(
        { email: email },
        { expiresIn: '15m' },
      ),
      refreshToken: await this.jwtService.signAsync(
        { email: email },
        { expiresIn: '7d' },
      ),
    };
  }

  async register(dto: CreateUserDto): Promise<AuthResult> {
    const { email } = dto;
    const candidate = await this.userRepository.findOneByEmail(email);

    if (candidate) {
      throw new HttpException('USER ALREADY EXISTS', HttpStatus.NOT_FOUND);
    }

    await this.userService.create(dto);

    return this.generateTokens(email);
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const { email, password } = dto;
    const user = await this.userRepository.findOneByEmail(email);

    if (!user) {
      throw new HttpException('USER DOESN`T EXIST', HttpStatus.NOT_FOUND);
    }

    const hash = await bcrypt.compare(password, user.password);

    if (!hash) {
      throw new HttpException('INCORRECT PASSWORD', HttpStatus.UNAUTHORIZED);
    }

    return this.generateTokens(email);
  }

  async refreshUserToken(token: string) {
    const payload: JwtPayload = await this.jwtService.verifyAsync(token);
    const user = await this.userRepository.findOneByEmail(payload.email);

    if (!user) {
      throw new UnauthorizedException();
    }

    return await this.jwtService.signAsync(
      { email: payload.email },
      { expiresIn: '15m' },
    );
  }
}
