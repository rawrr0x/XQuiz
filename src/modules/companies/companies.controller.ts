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
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { PaginationDto } from '../../common/utils/pagination/pagination.dto';
import { CompaniesService } from './companies.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User } from '../users/user.entity';
import { Company } from './company.entity';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { CreateInviteDto } from '../invites/dto/create-invite.dto';
import { OwnerGuard } from './guards/owner.guard';
import { Invite } from '../invites/invite.entity';
import type { Response } from 'express';
import { Parser } from 'json2csv';
import { Period } from '../../common/enums/period.enum';
import { AnalyticsQueryDto } from './dto/analytics-query.dto';

@ApiTags('companies')
@UseGuards(JwtAuthGuard)
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @ApiOperation({ summary: 'Get all companies' })
  @ApiQuery({
    type: PaginationDto,
    description: 'Optional data for pagination',
  })
  @ApiResponse({ status: 200, type: Company })
  @Get()
  async getAll(
    @Query() paginationDto: PaginationDto,
    @CurrentUser() user: User,
  ) {
    return this.companiesService.findAll(paginationDto, user.id);
  }

  @ApiOperation({ summary: 'Get one company by id' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiResponse({ status: 200, type: Company })
  @Get(':companyId')
  async getOneById(
    @Param('companyId', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    return this.companiesService.findOneById(id, user.id);
  }

  @ApiOperation({ summary: 'Create new company' })
  @ApiBody({ description: 'Data for company creating', type: CreateCompanyDto })
  @ApiResponse({ status: 201, description: 'Company have been created' })
  @Post()
  async create(
    @Body() createCompanyDto: CreateCompanyDto,
    @CurrentUser() user: User,
  ) {
    return this.companiesService.create(user, createCompanyDto);
  }

  @ApiOperation({ summary: 'Get members of company' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiResponse({ status: 200, type: Company })
  @Get(':companyId/members')
  async getCompanyMembers(
    @Param('companyId', ParseIntPipe) id: number,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.companiesService.findMembers(id, paginationDto);
  }

  @UseGuards(OwnerGuard)
  @Get(':companyId/members/completions/last')
  async getMembersLastCompletions(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.companiesService.findMembersLastCompletions(
      companyId,
      paginationDto,
    );
  }

  @ApiOperation({ summary: 'Get member average scores by period' })
  @ApiQuery({
    name: 'per_days',
    description: 'Period of completions',
    example: 7,
  })
  @ApiResponse({ status: 200, description: 'Member average scores by period' })
  @UseGuards(OwnerGuard)
  @Get(':companyId/members/:memberId/scores')
  async getMemberAverageScoresByQuizzes(
    @Param('memberId', ParseIntPipe) memberId: number,
    @Query('per_days', ParseIntPipe) per_days: Period,
  ) {
    return this.companiesService.findMemberQuizAnalyticsByPeriod(
      memberId,
      per_days,
    );
  }

  @ApiOperation({ summary: 'Delete member from company' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiParam({
    name: 'userId',
    description: 'ID of user you want to delete from company',
  })
  @ApiResponse({
    status: 200,
    description: 'User have been deleted from company',
  })
  @UseGuards(OwnerGuard)
  @Post(':companyId/members/delete/:userId')
  async deleteMember(
    @Param('companyId', ParseIntPipe) id: number,
    @Param('userId', ParseIntPipe) userId: number,
  ) {
    await this.companiesService.deleteMember(id, userId);
    return 'ok';
  }

  @ApiOperation({ summary: 'Make admin role to member' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiParam({
    name: 'userId',
    description: 'ID of user you want to make admin',
  })
  @ApiResponse({
    status: 200,
    description: 'Member role is ADMIN',
  })
  @UseGuards(OwnerGuard)
  @Post(':companyId/members/:memberId/make-admin')
  async setAdminRole(
    @Param('companyId', ParseIntPipe) id: number,
    @Param('memberId', ParseIntPipe) memberId: number,
  ) {
    return this.companiesService.setAdminRole(id, memberId);
  }

  @ApiOperation({ summary: 'Remove admin role from member' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiParam({
    name: 'userId',
    description: 'ID of user you want whose admin role you want to remove',
  })
  @ApiResponse({
    status: 200,
    description: 'Member role is MEMBER',
  })
  @UseGuards(OwnerGuard)
  @Post(':companyId/members/:memberId/remove-admin')
  async removeAdminRole(
    @Param('companyId', ParseIntPipe) id: number,
    @Param('memberId', ParseIntPipe) memberId: number,
  ) {
    return this.companiesService.removeAdminRole(id, memberId);
  }

  @ApiOperation({ summary: 'Get members average score in company by period' })
  @ApiQuery({
    type: AnalyticsQueryDto,
    description: 'Period of completions and optional data for pagination',
  })
  @ApiResponse({
    status: 200,
    description: 'Members average score in company by period',
  })
  @UseGuards(OwnerGuard)
  @Get(':companyId/members/analytics')
  async getMembersAnalytics(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Query() analyticsQueryDto: AnalyticsQueryDto,
  ) {
    const { per_days, ...paginationDto } = analyticsQueryDto;
    return this.companiesService.findMembersAnalyticsByPeriod(
      companyId,
      per_days,
      paginationDto,
    );
  }

  @ApiOperation({ summary: 'Get all company admins' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiQuery({
    type: PaginationDto,
    description: 'Optional data for pagination',
  })
  @ApiResponse({ status: 200, description: 'All company admins' })
  @UseGuards(OwnerGuard)
  @Get(':companyId/admins')
  async getCompanyAdmins(
    @Param('companyId', ParseIntPipe) id: number,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.companiesService.findAdmins(id, paginationDto);
  }

  @ApiOperation({ summary: 'Export all company members attempts in JSON file' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiResponse({
    status: 200,
    description: 'Client received JSON file with all attempts',
  })
  @UseGuards(OwnerGuard)
  @Get(':companyId/export/json')
  async getAllAttemptsJSON(
    @Param('companyId', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const attempts =
      await this.companiesService.findAllCompanyAttemptsToExport(id);

    res.setHeader('Content-Type', 'application/json');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=quiz-attempts.json',
    );

    res.json(attempts);
  }

  @ApiOperation({ summary: 'Export all company members attempts in CSV file' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiResponse({
    status: 200,
    description: 'Client received CSV file with all attempts',
  })
  @UseGuards(OwnerGuard)
  @Get(':companyId/export/csv')
  async getAllAttemptsCSV(
    @Param('companyId', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const attempts =
      await this.companiesService.findAllCompanyAttemptsToExport(id);

    const parser = new Parser();
    const csv = parser.parse(attempts);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=quiz-attempts.csv',
    );

    res.send(csv);
  }

  @ApiOperation({ summary: 'Get all company invites' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiQuery({
    type: PaginationDto,
    description: 'Optional data for pagination',
  })
  @ApiResponse({
    status: 200,
    type: Invite,
    description: 'All company invites',
  })
  @UseGuards(OwnerGuard)
  @Get(':companyId/invites')
  async getAllInvites(
    @Param('companyId', ParseIntPipe) id: number,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.companiesService.findInvites(id, paginationDto);
  }

  @ApiOperation({ summary: 'Invite user' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiBody({ description: 'Data for inviting user', type: CreateInviteDto })
  @ApiResponse({ status: 201, description: 'User have been invited' })
  @UseGuards(OwnerGuard)
  @Post(':companyId/invites')
  async inviteUser(
    @Param('companyId', ParseIntPipe) id: number,
    @CurrentUser() owner: User,
    @Body() createInviteDto: CreateInviteDto,
  ) {
    return this.companiesService.inviteUser(createInviteDto, id, owner.id);
  }

  @ApiOperation({ summary: 'Cancel invite' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiParam({
    name: 'inviteId',
    description: 'ID of invite you want to cancel',
  })
  @ApiResponse({ status: 200, description: 'Invite have been canceled' })
  @UseGuards(OwnerGuard)
  @Post(':companyId/invites/cancel/:inviteId')
  async cancelInvite(@Param('inviteId', ParseIntPipe) inviteId: number) {
    await this.companiesService.cancelInvite(inviteId);
    return 'ok';
  }

  @ApiOperation({ summary: 'Get all company requests' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiQuery({
    type: PaginationDto,
    description: 'Optional data for pagination',
  })
  @ApiResponse({
    status: 200,
    type: Invite,
    description: 'All company requests',
  })
  @UseGuards(OwnerGuard)
  @Get(':companyId/requests')
  async getAllRequests(
    @Param('companyId', ParseIntPipe) id: number,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.companiesService.findRequests(id, paginationDto);
  }

  @ApiOperation({ summary: 'Accept user request to join to company' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiParam({
    name: 'requestId',
    description: 'ID of request you want to accept',
  })
  @ApiResponse({ status: 200, description: 'User have been added to company' })
  @UseGuards(OwnerGuard)
  @Post(':companyId/requests/accept/:requestId')
  async acceptRequest(
    @Param('companyId', ParseIntPipe) id: number,
    @Param('requestId', ParseIntPipe) requestId: number,
  ) {
    return this.companiesService.acceptRequest(requestId, id);
  }

  @ApiOperation({ summary: 'Decline user request to join to company' })
  @ApiParam({ name: 'companyId', description: 'ID of company you want to get' })
  @ApiParam({
    name: 'requestId',
    description: 'ID of request you want to decline',
  })
  @UseGuards(OwnerGuard)
  @Post(':companyId/requests/decline/:requestId')
  async declineRequest(@Param('requestId', ParseIntPipe) requestId: number) {
    await this.companiesService.declineRequest(requestId);
    return 'ok';
  }

  @ApiOperation({ summary: 'Update company' })
  @ApiBody({ description: 'Data for company updating', type: UpdateCompanyDto })
  @ApiResponse({ status: 201, description: 'Company have been updated' })
  @UseGuards(OwnerGuard)
  @Patch(':companyId')
  async update(
    @Param('companyId', ParseIntPipe) id: number,
    @CurrentUser() user: User,
    @Body() updateCompanyDto: UpdateCompanyDto,
  ) {
    return this.companiesService.update(updateCompanyDto, id);
  }

  @ApiOperation({ summary: 'Delete company' })
  @ApiParam({
    name: 'companyId',
    description: 'ID of company you want to delete',
  })
  @ApiResponse({ status: 201, description: 'Company have been deleted' })
  @UseGuards(OwnerGuard)
  @Delete(':companyId')
  async delete(@Param('companyId', ParseIntPipe) id: number) {
    await this.companiesService.delete(id);
    return 'ok';
  }
}
