import {
  CanActivate,
  ExecutionContext,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CompaniesService } from '../companies.service';
import { Request } from 'express';
import { UsersService } from 'src/modules/users/users.service';
import { User } from 'src/modules/users/user.entity';

@Injectable()
export class OwnerGuard implements CanActivate {
  constructor(
    private readonly companiesService: CompaniesService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const request: Request = ctx.switchToHttp().getRequest();
    const companyId = Number(request.params.id);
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
      throw new NotFoundException();
    }

    return true;
  }
}
