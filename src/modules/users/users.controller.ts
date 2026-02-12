import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './user.entity';
import { PaginationDto } from 'src/common/pagination/pagination.dto';
import { PaginatedResult } from 'src/common/pagination/paginated-result.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { UserRequest } from 'src/common/interfaces/user-request.interface';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @ApiOperation({ summary: 'Get all users' })
  @Get()
  async getAll(
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResult<User[]>> {
    return this.userService.findAll(paginationDto);
  }

  @ApiOperation({ summary: 'Get user information' })
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getUserInfo(@Req() req: UserRequest) {
    return this.userService.getUserInfo(req.user);
  }

  @ApiOperation({ summary: 'Get one user by id' })
  @Get(':id')
  async getOneById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<User | null> {
    return this.userService.findById(id);
  }

  @ApiOperation({ summary: 'Create user' })
  @Post()
  async create(
    @Body() createUserDto: CreateUserDto,
  ): Promise<User | undefined> {
    return this.userService.create(createUserDto);
  }

  @ApiOperation({ summary: 'Update user' })
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<User | null> {
    return this.userService.update(id, updateUserDto);
  }

  @ApiOperation({ summary: 'Delete user' })
  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.userService.delete(id);
  }
}
