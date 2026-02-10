import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import type { Response } from 'express';
import { LoginDto } from './dto/login.dto';
import { AuthResult } from 'src/common/interfaces/auth-result.interface';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
// import {
//   ACCESS_TOKEN_MAX_AGE,
//   REFRESH_TOKEN_MAX_AGE,
// } from 'src/common/constants';

@ApiTags('Authorization')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Registration' })
  @Post('register')
  async register(@Body() dto: CreateUserDto): Promise<AuthResult> {
    const { accessToken, refreshToken } = await this.authService.register(dto);

    // response.cookie('accessToken', accessToken, {
    //   httpOnly: true,
    //   secure: false,
    //   sameSite: 'strict',
    //   maxAge: ACCESS_TOKEN_MAX_AGE,
    // });

    // response.cookie('refreshToken', refreshToken, {
    //   httpOnly: true,
    //   secure: false,
    //   sameSite: 'strict',
    //   maxAge: REFRESH_TOKEN_MAX_AGE,
    // });

    return { accessToken, refreshToken };
  }

  @ApiOperation({ summary: 'Login' })
  @Post('login')
  async login(@Body() dto: LoginDto): Promise<AuthResult> {
    const { accessToken, refreshToken } = await this.authService.login(dto);

    return { accessToken, refreshToken };
  }
}
