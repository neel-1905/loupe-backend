import { IsOptional, IsBoolean } from 'class-validator';
import { Transform, TransformFnParams } from 'class-transformer';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';

export class GetBusinessesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }: TransformFnParams): boolean | undefined => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return undefined; // returning undefined if invalid allows class-validator to fail cleanly
  })
  isBlocked?: boolean;
}
