import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum } from 'class-validator';
import { Period } from '../../../common/enums/period.enum';
import { PaginationDto } from '../../../common/utils/pagination/pagination.dto';

export class AnalyticsQueryDto extends PartialType(PaginationDto) {
  @IsEnum(Period, {
    message: 'per_days must be 1, 7, or 30',
  })
  @Type(() => Number)
  per_days: Period;
}
