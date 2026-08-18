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
  Res,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { QuizzesService } from './quizzes.service';
import { CreateQuizRequestDto } from './dto/create-quiz-request.dto';
import { OwnerGuard } from '../companies/guards/owner.guard';
import { PaginationDto } from '../../common/utils/pagination/pagination.dto';
import { Quiz } from './quiz.entity';
import { UpdateQuizRequestDto } from './dto/update-quiz-request.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/user.entity';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import type { Response } from 'express';
import { Parser } from 'json2csv';

@ApiTags('quizzes')
@UseGuards(JwtAuthGuard)
@Controller('quizzes')
export class QuizzesController {
  constructor(private readonly quizzesService: QuizzesService) {}

  @ApiOperation({ summary: 'Get quizzes of company' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiResponse({ status: 200, type: Quiz })
  @Get(':companyId')
  async getAll(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.quizzesService.findCompanyQuizzes(companyId, paginationDto);
  }

  @ApiOperation({ summary: 'Create quiz' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiBody({
    description: 'Data for creating quiz',
    type: CreateQuizRequestDto,
  })
  @ApiResponse({ status: 201, description: 'Quiz have been created' })
  @UseGuards(OwnerGuard)
  @Post(':companyId')
  async create(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Body() createQuizDto: CreateQuizRequestDto,
    @CurrentUser() user: User,
  ) {
    return this.quizzesService.create(companyId, createQuizDto, user.id);
  }

  @ApiOperation({ summary: 'Start quiz' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiParam({ name: 'id', description: 'ID of quiz you want to start' })
  @ApiResponse({
    status: 201,
    description: 'Client received a quiz',
    type: Quiz,
  })
  @Post(':companyId/start/:id')
  async startQuiz(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    return this.quizzesService.startQuiz(user.id, companyId, id);
  }

  @Post(':companyId/submit/:id')
  async submitQuiz(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() submitQuizDto: SubmitQuizDto,
    @CurrentUser() user: User,
  ) {
    return this.quizzesService.submitQuiz(user.id, submitQuizDto);
  }

  @ApiOperation({ summary: 'Export all quiz attempts in CSV file' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiParam({ name: 'id', description: 'ID of quiz you want to get' })
  @ApiResponse({
    status: 200,
    description: 'Client received CSV file with all attempts',
  })
  @UseGuards(OwnerGuard)
  @Get(':companyId/export/json/:id')
  async getAllQuizAttemptsJSON(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const attempts = await this.quizzesService.findAllQuizAttemptsToExport(id);

    res.setHeader('Content-Type', 'application/json');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=quiz-attempts.json',
    );

    res.json(attempts);
  }

  @ApiOperation({ summary: 'Export all quiz attempts in JSON file' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiParam({ name: 'id', description: 'ID of quiz you want to get' })
  @ApiResponse({
    status: 200,
    description: 'Client received JSON file with all attempts',
  })
  @UseGuards(OwnerGuard)
  @Get(':companyId/export/csv/:id')
  async getAllQuizAttemptsCSV(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const attempts = await this.quizzesService.findAllQuizAttemptsToExport(id);

    const parser = new Parser();
    const csv = parser.parse(attempts);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=quiz-attempts.csv',
    );

    res.send(csv);
  }

  @ApiOperation({ summary: 'Update quiz' })
  @ApiParam({ name: 'id', description: 'ID of quiz you want to update' })
  @ApiBody({
    description: 'Data for updating quiz',
    type: UpdateQuizRequestDto,
  })
  @ApiResponse({
    status: 200,
    type: Quiz,
    description: 'Quiz have been updated',
  })
  @UseGuards(OwnerGuard)
  @Patch(':companyId/update/:id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateQuizDto: UpdateQuizRequestDto,
  ) {
    return this.quizzesService.update(id, updateQuizDto);
  }

  @ApiOperation({ summary: 'Delete quiz' })
  @ApiParam({ name: 'id', description: 'ID of quiz you want to delete' })
  @ApiResponse({ status: 200, description: 'Quiz have been deleted' })
  @UseGuards(OwnerGuard)
  @Delete(':companyId/delete/:id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    await this.quizzesService.delete(id);
    return 'ok';
  }
}
