import {
  Body,
  Controller,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import type { Request, Response } from 'express';
import { LoginDto } from './dto/login.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ACCESS_TOKEN_MAX_AGE,
  REFRESH_TOKEN_MAX_AGE,
} from 'src/common/constants';
import { JwtCookieRequest } from 'src/common/interfaces/jwt-cookie-request.interface';

@ApiTags('Authorization')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  setTokenToCookie(res: Response, name: string, token: string, maxAge: number) {
    return res.cookie(name, token, {
      httpOnly: true,
      secure: false,
      sameSite: 'strict',
      maxAge,
    });
  }

  @ApiOperation({ summary: 'Registration' })
  @Post('register')
  async register(
    @Body() dto: CreateUserDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { accessToken, refreshToken } = await this.authService.register(dto);

    this.setTokenToCookie(
      res,
      'accessToken',
      accessToken,
      ACCESS_TOKEN_MAX_AGE,
    );
    this.setTokenToCookie(
      res,
      'refreshToken',
      refreshToken,
      REFRESH_TOKEN_MAX_AGE,
    );

    return 'ok';
  }

  @ApiOperation({ summary: 'Login' })
  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { accessToken, refreshToken } = await this.authService.login(dto);

    this.setTokenToCookie(
      res,
      'accessToken',
      accessToken,
      ACCESS_TOKEN_MAX_AGE,
    );
    this.setTokenToCookie(
      res,
      'refreshToken',
      refreshToken,
      REFRESH_TOKEN_MAX_AGE,
    );

    return 'ok';
  }

  @ApiOperation({ summary: 'Logout' })
  @Post('logout')
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    return 'ok';
  }

  @ApiOperation({ summary: 'Tokens refresh' })
  @Post('refresh')
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const cookies = req.cookies as JwtCookieRequest;
    const token = cookies['refreshToken'];

    if (!token) {
      throw new UnauthorizedException();
    }

    const newAccessToken = await this.authService.refreshUserToken(token);

    this.setTokenToCookie(
      res,
      'accessToken',
      newAccessToken,
      ACCESS_TOKEN_MAX_AGE,
    );

    return 'ok';
  }
}
