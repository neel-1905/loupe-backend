import { IsOptional, IsString, IsInt, Min, Max, IsIn } from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100) // Caps payload limit per request
  limit?: number = 20;

  @IsOptional()
  @IsString()
  @Transform(({ value }: { value: string }) => value?.trim()) // Trims extra whitespace
  search?: string;

  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @IsOptional()
  @IsIn(['asc', 'desc', 'ASC', 'DESC'])
  @Transform(({ value }: { value: string }) => value?.toLowerCase())
  sortOrder?: 'asc' | 'desc' = 'desc';

  // Helper calculation for Prisma skip offset
  get skip(): number {
    return ((this.page ?? 1) - 1) * (this.limit ?? 20);
  }
}
