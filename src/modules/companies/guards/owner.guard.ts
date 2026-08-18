import {
  CanActivate,
  ExecutionContext,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CompaniesService } from '../companies.service';
import { Request } from 'express';
import { UsersService } from '../../../modules/users/users.service';
import { User } from '../../../modules/users/user.entity';
import { CompanyMembersService } from '../../../modules/company-members/company-members.service';
import { CompanyRole } from '../../../common/enums/company-role.enum';

@Injectable()
export class OwnerGuard implements CanActivate {
  constructor(
    private readonly companiesService: CompaniesService,
    private readonly usersService: UsersService,
    private readonly companyMembersService: CompanyMembersService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const request: Request = ctx.switchToHttp().getRequest();
    const companyId = Number(request.params.companyId);
    const user = request.user as User;

    const existingUser = await this.usersService.findById(user.id);

    if (!existingUser) {
      throw new UnauthorizedException();
    }

    const company = await this.companiesService.findOneById(
      Number(companyId),
      existingUser.id,
    );

    if (!company) {
      throw new NotFoundException();
    }

    if (company.ownerId !== existingUser.id) {
      const member = await this.companyMembersService.findCompanyMember(
        company.id,
        user.id,
      );

      if (!member || member.companyRole !== CompanyRole.ADMIN) {
        throw new NotFoundException();
      }
    }

    return true;
  }
}
