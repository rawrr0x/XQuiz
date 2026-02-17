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
import {
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './user.entity';
import { PaginationDto } from 'src/common/utils/pagination/pagination.dto';
import { PaginatedResult } from 'src/common/utils/pagination/paginated-result.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @ApiOperation({ summary: 'Get all users' })
  @ApiQuery({ type: PaginationDto })
  @ApiResponse({ status: 200, type: [User] })
  @UseGuards(JwtAuthGuard)
  @Get()
  async getAll(
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResult<User[]>> {
    return this.userService.findAll(paginationDto);
  }

  @ApiOperation({ summary: 'Get user information' })
  @ApiResponse({ status: 200, type: User })
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getUserInfo(@CurrentUser() user: User) {
    return user;
  }

  @ApiOperation({ summary: 'Get one user by id' })
  @ApiParam({ name: 'id', description: 'ID of user you want to get' })
  @ApiResponse({ status: 200, type: User })
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getOneById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<User | null> {
    return this.userService.findById(id);
  }

  @ApiOperation({ summary: 'Update user' })
  @ApiResponse({ status: 200, type: User, description: 'Updated user' })
  @UseGuards(JwtAuthGuard)
  @Patch()
  async update(
    @CurrentUser() user: User,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<User | null> {
    return this.userService.update(user.id, updateUserDto);
  }

  @ApiOperation({ summary: 'Delete user' })
  @UseGuards(JwtAuthGuard)
  @Delete()
  async delete(@CurrentUser() user: User): Promise<string> {
    await this.userService.delete(user.id, user.email);
    return 'ok';
  }
}
