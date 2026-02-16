import { forwardRef, Module } from '@nestjs/common';
import { CompanyRepository } from './company.repository';
import { CompaniesController } from './companies.controller';
import { CompaniesService } from './companies.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from './company.entity';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([Company]), forwardRef(() => UsersModule)],
  controllers: [CompaniesController],
  providers: [CompanyRepository, CompaniesService],
  exports: [CompanyRepository, CompaniesService],
})
export class CompaniesModule {}
