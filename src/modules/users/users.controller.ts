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
import { UsersService } from './users.service';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './user.entity';
import { PaginationDto } from '../../common/utils/pagination/pagination.dto';
import { PaginatedResult } from '../../common/utils/pagination/paginated-result.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Invite } from '../invites/invite.entity';
import { CompanyMember } from '../company-members/company-member.entity';
import { Company } from '../companies/company.entity';
import { CreateRequestDto } from '../requests/dto/create-request.dto';
import type { Response } from 'express';
import { Parser } from 'json2csv';
import { Period } from '../../common/enums/period.enum';
import { Notification } from '../notifications/notification.entity';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @ApiOperation({ summary: 'Get all users' })
  @ApiQuery({
    type: PaginationDto,
    description: 'Optional data for pagination',
  })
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

  @ApiOperation({ summary: 'Get user average scores by period' })
  @ApiQuery({
    name: 'per_days',
    description: 'Period of completions',
    example: 7,
  })
  @ApiResponse({ status: 200, description: 'User average scores by period' })
  @UseGuards(JwtAuthGuard)
  @Get('scores')
  async getUserAverageScoresByQuizzes(
    @CurrentUser() user: User,
    @Query('per_days') per_days: Period,
  ) {
    return this.userService.findUserQuizAnalyticsByPeriod(user.id, per_days);
  }

  @ApiOperation({ summary: 'Get user last completions' })
  @ApiQuery({
    type: PaginationDto,
    description: 'Optional data for pagination',
  })
  @ApiResponse({
    status: 200,
    description: 'List of quizzes and their last completion time',
  })
  @UseGuards(JwtAuthGuard)
  @Get('completions/last')
  async getUserLastCompletions(
    @CurrentUser() user: User,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.userService.findUserLastCompletions(user.id, paginationDto);
  }

  @ApiOperation({ summary: 'Get user overall score' })
  @ApiParam({ name: 'id', description: 'ID of user' })
  @ApiResponse({ status: 200, description: 'User overall score' })
  @UseGuards(JwtAuthGuard)
  @Get(':id/overall')
  async getUserOverallScore(@Param('id', ParseIntPipe) id: number) {
    return this.userService.findUserOverallScore(id);
  }

  @ApiOperation({ summary: 'Get user invites from companies' })
  @ApiQuery({
    type: PaginationDto,
    description: 'Optional data for pagination',
  })
  @ApiResponse({ status: 200, type: Invite, description: 'User invites' })
  @UseGuards(JwtAuthGuard)
  @Get('invites')
  async getUserInvites(
    @Query() paginationDto: PaginationDto,
    @CurrentUser() user: User,
  ) {
    return this.userService.findUserInvites(user.id, paginationDto);
  }

  @ApiOperation({ summary: 'Accept invite from company' })
  @ApiParam({ name: 'id', description: 'ID of invite' })
  @ApiResponse({
    status: 200,
    type: CompanyMember,
    description: 'Invite have been accepted',
  })
  @UseGuards(JwtAuthGuard)
  @Post('invites/accept/:id')
  async acceptInvite(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    return this.userService.acceptInvite(user.id, id);
  }

  @ApiOperation({ summary: 'Decline invite from company' })
  @ApiParam({ name: 'id', description: 'ID of invite' })
  @ApiResponse({ status: 200, description: 'Invite have been declined' })
  @UseGuards(JwtAuthGuard)
  @Post('invites/decline/:id')
  async decline(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    await this.userService.declineInvite(user.id, id);
    return 'ok';
  }

  @ApiOperation({ summary: 'Get user invites from companies' })
  @ApiQuery({
    type: PaginationDto,
    description: 'Optional data for pagination',
  })
  @ApiResponse({ status: 200, type: Invite, description: 'User invites' })
  @UseGuards(JwtAuthGuard)
  @Get('requests')
  async getAllRequests(
    @Query() paginationDto: PaginationDto,
    @CurrentUser() user: User,
  ) {
    return this.userService.findUserRequests(user.id, paginationDto);
  }

  @ApiOperation({ summary: 'Get user companies' })
  @ApiResponse({ status: 200, type: Company })
  @UseGuards(JwtAuthGuard)
  @Get('companies')
  async getUser(
    @CurrentUser() user: User,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.userService.findMemberships(user.id, paginationDto);
  }

  @ApiOperation({ summary: 'Get user own companies' })
  @ApiQuery({
    type: PaginationDto,
    description: 'Optional data for pagination',
  })
  @ApiResponse({
    status: 200,
    type: Company,
    description: 'All user own companies',
  })
  @UseGuards(JwtAuthGuard)
  @Get('companies/own')
  async getAllOwnCompanies(
    @Query() paginationDto: PaginationDto,
    @CurrentUser() user: User,
  ) {
    return this.userService.findOwnCompanies(user.id, paginationDto);
  }

  @ApiOperation({ summary: 'Create request to join to company' })
  @ApiParam({ name: 'id', description: 'ID of company you want to join' })
  @ApiBody({ type: CreateRequestDto, description: 'Data for creating request' })
  @UseGuards(JwtAuthGuard)
  @Post('companies/join/:id')
  async createRequest(
    @Param('id', ParseIntPipe) id: number,
    @Body() createRequestDto: CreateRequestDto,
    @CurrentUser() user: User,
  ) {
    return this.userService.createRequest(user.id, createRequestDto, id);
  }

  @ApiOperation({ summary: 'Leave company' })
  @ApiResponse({
    status: 200,
    description: 'User have been deleted from company',
  })
  @UseGuards(JwtAuthGuard)
  @Post('companies/leave/:id')
  async leftFromCompany(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    await this.userService.leaveCompany(user.id, id);
    return 'ok';
  }

  @ApiOperation({ summary: 'Export all user attempt in JSON file' })
  @ApiResponse({
    status: 200,
    description: 'Client received JSON file with all attempts',
  })
  @UseGuards(JwtAuthGuard)
  @Get('attempts/export/json')
  async getAllAttemptsJSON(@CurrentUser() user: User, @Res() res: Response) {
    const attempts = await this.userService.findAllUserAttemptsToExport(
      user.id,
    );

    res.setHeader('Content-Type', 'application/json');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=quiz-attempts.json',
    );

    res.json(attempts);
  }

  @ApiOperation({ summary: 'Export all user attempt in CSV file' })
  @ApiResponse({
    status: 200,
    description: 'Client received CSV file with all attempts',
  })
  @UseGuards(JwtAuthGuard)
  @Get('attempts/export/csv')
  async getAllAttemptsCSV(@CurrentUser() user: User, @Res() res: Response) {
    const attempts = await this.userService.findAllUserAttemptsToExport(
      user.id,
    );

    const parser = new Parser();
    const csv = parser.parse(attempts);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=quiz-attempts.csv',
    );

    res.send(csv);
  }

  @ApiOperation({ summary: 'Get all user notifications' })
  @ApiQuery({
    type: PaginationDto,
    description: 'Optional data for pagination',
  })
  @ApiResponse({ status: 200, description: 'User notifications' })
  @UseGuards(JwtAuthGuard)
  @Get('notifications')
  async getUserNotifications(
    @CurrentUser() user: User,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.userService.findUserNotifications(user.id, paginationDto);
  }

  @ApiOperation({ summary: 'Get one notification' })
  @ApiParam({
    name: 'notificationId',
    description: 'ID of notification you want to get',
  })
  @ApiResponse({ status: 200, type: Notification })
  @UseGuards(JwtAuthGuard)
  @Get('notifications/:notificationId')
  async getUserNotification(
    @CurrentUser() user: User,
    @Param('notificationId', ParseIntPipe) notificationId: number,
  ) {
    return this.userService.findUserNotification(user.id, notificationId);
  }

  @ApiOperation({ summary: 'Get one notification' })
  @ApiParam({
    name: 'notificationId',
    description: 'ID of notification you want to get',
  })
  @ApiResponse({ status: 200, type: Notification })
  @UseGuards(JwtAuthGuard)
  @Get('notifications/:notificationId/read')
  async markNotificationAsRead(
    @Param('notificationId', ParseIntPipe) notificationId: number,
  ) {
    return this.userService.markNotificationAsRead(notificationId);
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
  @ApiBody({ type: UpdateUserDto, description: 'Data for updating user' })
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
