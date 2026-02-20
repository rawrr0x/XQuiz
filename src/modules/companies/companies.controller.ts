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
  UseGuards,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { PaginationDto } from 'src/common/utils/pagination/pagination.dto';
import { CompaniesService } from './companies.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User } from '../users/user.entity';
import { Company } from './company.entity';
import { UpdateCompanyDto } from './dto/update-company.dto';

@ApiTags('companies')
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @ApiOperation({ summary: 'Get all companies' })
  @ApiQuery({ type: PaginationDto })
  @ApiResponse({ status: 200, type: Company })
  @UseGuards(JwtAuthGuard)
  @Get()
  async getAll(
    @Query() paginationDto: PaginationDto,
    @CurrentUser() user: User,
  ) {
    return this.companiesService.findAll(paginationDto, user.id);
  }

  @ApiOperation({ summary: 'Get one company by id' })
  @ApiParam({ name: 'id', description: 'ID of company you want to get' })
  @ApiResponse({ status: 200, type: Company })
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getOneById(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    return this.companiesService.findOneById(id, user.id);
  }

  @ApiOperation({ summary: 'Create new company' })
  @ApiBody({ description: 'Data for company creating', type: CreateCompanyDto })
  @ApiResponse({ status: 201, description: 'Company have been created' })
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(
    @Body() createCompanyDto: CreateCompanyDto,
    @CurrentUser() user: User,
  ) {
    return this.companiesService.create(user, createCompanyDto);
  }

  @ApiOperation({ summary: 'Update company' })
  @ApiBody({ description: 'Data for company updating', type: UpdateCompanyDto })
  @ApiResponse({ status: 201, description: 'Company have been updated' })
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
    @Body() updateCompanyDto: UpdateCompanyDto,
  ) {
    return this.companiesService.update(user.id, updateCompanyDto, id);
  }

  @ApiOperation({ summary: 'Delete company' })
  @ApiParam({ name: 'id', description: 'ID of company you want to delete' })
  @ApiResponse({ status: 201, description: 'Company have been deleted' })
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async delete(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    await this.companiesService.delete(id, user.id);
    return 'ok';
  }
}
