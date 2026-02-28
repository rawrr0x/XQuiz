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
import { CreateInviteDto } from '../invites/dto/create-invite.dto';
import { OwnerGuard } from './guards/owner.guard';
import { Invite } from '../invites/invite.entity';
import { Quiz } from '../quizzes/quiz.entity';
import { CreateQuizRequestDto } from '../quizzes/dto/create-quiz-request.dto';

@ApiTags('companies')
@UseGuards(JwtAuthGuard)
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @ApiOperation({ summary: 'Get all companies' })
  @ApiQuery({ type: PaginationDto })
  @ApiResponse({ status: 200, type: Company })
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
  @Post()
  async create(
    @Body() createCompanyDto: CreateCompanyDto,
    @CurrentUser() user: User,
  ) {
    return this.companiesService.create(user, createCompanyDto);
  }

  @ApiOperation({ summary: 'Get quizzes of company' })
  @ApiParam({ name: 'id', description: 'ID of company you want to get' })
  @ApiResponse({ status: 200, type: Quiz })
  @Get(':id/quizzes')
  async getCompanyQuizzes(
    @Param('id', ParseIntPipe) id: number,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.companiesService.findQuizzes(id, paginationDto);
  }

  @ApiOperation({ summary: 'Create quiz' })
  @ApiBody({
    description: 'Data for creating quiz',
    type: CreateQuizRequestDto,
  })
  @ApiResponse({ status: 201, description: 'Quiz have been created' })
  @UseGuards(OwnerGuard)
  @Post(':id/quizzes')
  async createQuiz(
    @Param('id', ParseIntPipe) id: number,
    @Body() createQuizRequestDto: CreateQuizRequestDto,
  ) {
    return this.companiesService.createQuiz(id, createQuizRequestDto);
  }

  @ApiOperation({ summary: 'Get members of company' })
  @ApiParam({ name: 'id', description: 'ID of company you want to get' })
  @ApiResponse({ status: 200, type: Company })
  @Get(':id/members')
  async getCompanyMembers(
    @Param('id', ParseIntPipe) id: number,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.companiesService.findMembers(id, paginationDto);
  }

  @ApiOperation({ summary: 'Delete member from company' })
  @ApiParam({ name: 'id', description: 'ID of company you want to get' })
  @ApiParam({
    name: 'userId',
    description: 'ID of user you want to delete from company',
  })
  @ApiResponse({
    status: 200,
    description: 'User have been deleted from company',
  })
  @UseGuards(OwnerGuard)
  @Post(':id/members/delete/:userId')
  async deleteMember(
    @Param('id', ParseIntPipe) id: number,
    @Param('userId', ParseIntPipe) userId: number,
  ) {
    await this.companiesService.deleteMember(id, userId);
    return 'ok';
  }

  @ApiOperation({ summary: 'Make admin role to member' })
  @ApiParam({ name: 'id', description: 'ID of company you want to get' })
  @ApiParam({
    name: 'userId',
    description: 'ID of user you want to make admin',
  })
  @ApiResponse({
    status: 200,
    description: 'Member role is ADMIN',
  })
  @UseGuards(OwnerGuard)
  @Post(':id/members/:memberId/make-admin')
  async setAdminRole(
    @Param('id', ParseIntPipe) id: number,
    @Param('memberId', ParseIntPipe) memberId: number,
  ) {
    return this.companiesService.setAdminRole(id, memberId);
  }

  @ApiOperation({ summary: 'Remove admin role from member' })
  @ApiParam({ name: 'id', description: 'ID of company you want to get' })
  @ApiParam({
    name: 'userId',
    description: 'ID of user you want whose admin role you want to remove',
  })
  @ApiResponse({
    status: 200,
    description: 'Member role is MEMBER',
  })
  @UseGuards(OwnerGuard)
  @Post(':id/members/:memberId/remove-admin')
  async removeAdminRole(
    @Param('id', ParseIntPipe) id: number,
    @Param('memberId', ParseIntPipe) memberId: number,
  ) {
    return this.companiesService.removeAdminRole(id, memberId);
  }

  @ApiOperation({ summary: 'Get all company admins' })
  @ApiParam({ name: 'id', description: 'ID of company you want to get' })
  @ApiQuery({
    type: PaginationDto,
    description: 'Optional data for pagination',
  })
  @ApiResponse({ status: 200, description: 'All company admins' })
  @UseGuards(OwnerGuard)
  @Get(':id/admins')
  async getCompanyAdmins(
    @Param('id', ParseIntPipe) id: number,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.companiesService.findAdmins(id, paginationDto);
  }

  @ApiOperation({ summary: 'Get all company invites' })
  @ApiParam({ name: 'id', description: 'ID of company you want to get' })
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
  @Get(':id/invites')
  async getAllInvites(
    @Param('id', ParseIntPipe) id: number,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.companiesService.findInvites(id, paginationDto);
  }

  @ApiOperation({ summary: 'Invite user' })
  @ApiBody({ description: 'Data for inviting user', type: CreateInviteDto })
  @ApiResponse({ status: 201, description: 'User have been invited' })
  @UseGuards(OwnerGuard)
  @Post(':id/invites')
  async inviteUser(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() owner: User,
    @Body() createInviteDto: CreateInviteDto,
  ) {
    return this.companiesService.inviteUser(createInviteDto, id, owner.id);
  }

  @ApiOperation({ summary: 'Cancel invite' })
  @ApiParam({ name: 'id', description: 'ID of company you want to get' })
  @ApiParam({
    name: 'inviteId',
    description: 'ID of invite you want to cancel',
  })
  @ApiResponse({ status: 200, description: 'Invite have been canceled' })
  @UseGuards(OwnerGuard)
  @Post(':id/invites/cancel/:inviteId')
  async cancelInvite(@Param('inviteId', ParseIntPipe) inviteId: number) {
    await this.companiesService.cancelInvite(inviteId);
    return 'ok';
  }

  @ApiOperation({ summary: 'Get all company requests' })
  @ApiParam({ name: 'id', description: 'ID of company you want to get' })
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
  @Get(':id/requests')
  async getAllRequests(
    @Param('id', ParseIntPipe) id: number,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.companiesService.findRequests(id, paginationDto);
  }

  @ApiOperation({ summary: 'Accept user request to join to company' })
  @ApiParam({ name: 'id', description: 'ID of company you want to get' })
  @ApiParam({
    name: 'requestId',
    description: 'ID of request you want to accept',
  })
  @ApiResponse({ status: 200, description: 'User have been added to company' })
  @UseGuards(OwnerGuard)
  @Post(':id/requests/accept/:requestId')
  async acceptRequest(
    @Param('id', ParseIntPipe) id: number,
    @Param('requestId', ParseIntPipe) requestId: number,
  ) {
    return this.companiesService.acceptRequest(requestId, id);
  }

  @ApiOperation({ summary: 'Decline user request to join to company' })
  @ApiParam({ name: 'id', description: 'ID of company you want to get' })
  @ApiParam({
    name: 'requestId',
    description: 'ID of request you want to decline',
  })
  @UseGuards(OwnerGuard)
  @Post(':id/requests/decline/:requestId')
  async declineRequest(@Param('requestId', ParseIntPipe) requestId: number) {
    await this.companiesService.declineRequest(requestId);
    return 'ok';
  }

  @ApiOperation({ summary: 'Update company' })
  @ApiBody({ description: 'Data for company updating', type: UpdateCompanyDto })
  @ApiResponse({ status: 201, description: 'Company have been updated' })
  @UseGuards(OwnerGuard)
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
    @Body() updateCompanyDto: UpdateCompanyDto,
  ) {
    return this.companiesService.update(updateCompanyDto, id);
  }

  @ApiOperation({ summary: 'Delete company' })
  @ApiParam({ name: 'id', description: 'ID of company you want to delete' })
  @ApiResponse({ status: 201, description: 'Company have been deleted' })
  @UseGuards(OwnerGuard)
  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    await this.companiesService.delete(id);
    return 'ok';
  }
}
