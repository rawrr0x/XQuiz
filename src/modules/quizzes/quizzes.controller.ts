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
import { PaginationDto } from 'src/common/utils/pagination/pagination.dto';
import { Quiz } from './quiz.entity';
import { UpdateQuizRequestDto } from './dto/update-quiz-request.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { User } from '../users/user.entity';
import { SubmitQuizDto } from './dto/submit-quiz.dto';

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
  ) {
    return this.quizzesService.create(companyId, createQuizDto);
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
