import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './user.entity';
import { PaginationDto } from 'src/common/pagination/pagination.dto';
import { PaginatedResult } from 'src/common/pagination/paginated-result.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @ApiOperation({ summary: 'Get all users' })
  @UseGuards(JwtAuthGuard)
  @Get()
  async getAll(
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResult<User[]>> {
    return this.userService.findAll(paginationDto);
  }

  @ApiOperation({ summary: 'Get user information' })
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getUserInfo(@CurrentUser() user: string) {
    return this.userService.getUserInfo(user);
  }

  @ApiOperation({ summary: 'Get one user by id' })
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getOneById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<User | null> {
    return this.userService.findById(id);
  }

  @ApiOperation({ summary: 'Update user' })
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<User | null> {
    return this.userService.update(id, updateUserDto);
  }

  @ApiOperation({ summary: 'Delete user' })
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async delete(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: string,
  ): Promise<string> {
    await this.userService.delete(id, user);
    return 'ok';
  }
}
