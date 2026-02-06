import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { ApiTags } from '@nestjs/swagger';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { GeneralResponce } from 'src/common/interfaces/generalResponse';
import { User } from './user.entity';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @Get()
  async getAll(): Promise<GeneralResponce<User[]>> {
    const res = await this.userService.findAll();
    return {
      status_code: HttpStatus.OK,
      detail: res,
      result: 'working',
    };
  }

  @Get(':id')
  async getOneById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<GeneralResponce<User | null>> {
    const res = await this.userService.findById(id);
    return {
      status_code: HttpStatus.OK,
      detail: res,
      result: 'working',
    };
  }

  @Post()
  async create(
    @Body() createUserDto: CreateUserDto,
  ): Promise<GeneralResponce<User>> {
    const res = await this.userService.create(createUserDto);
    return {
      status_code: HttpStatus.OK,
      detail: res,
      result: 'working',
    };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<GeneralResponce<User | null>> {
    const res = await this.userService.update(id, updateUserDto);
    return {
      status_code: HttpStatus.OK,
      detail: res,
      result: 'working',
    };
  }

  @Delete(':id')
  async elete(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<GeneralResponce<string>> {
    await this.userService.delete(id);
    return {
      status_code: HttpStatus.OK,
      detail: `user with ID:${id} have been deleted`,
      result: 'working',
    };
  }
}
