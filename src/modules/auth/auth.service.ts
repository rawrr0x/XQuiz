import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { UserRepository } from '../users/users.repository';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { AuthResult } from 'src/common/interfaces/auth-result.interface';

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
        { email },
        { expiresIn: '15m' },
      ),
      refreshToken: await this.jwtService.signAsync(
        { email },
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
    const candidate = await this.userRepository.findOneByEmail(email);

    if (!candidate) {
      throw new HttpException('USER DOESN`T EXIST', HttpStatus.NOT_FOUND);
    }

    const hash = await bcrypt.compare(password, candidate.password);

    if (!hash) {
      throw new HttpException('INCORRENT PASSWORD', HttpStatus.NOT_FOUND);
    }

    return this.generateTokens(email);
  }
}
