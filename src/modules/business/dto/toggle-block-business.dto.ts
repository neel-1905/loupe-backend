import { IsBoolean, IsNotEmpty } from 'class-validator';

export class ToggleBlockBusinessDto {
  @IsBoolean()
  @IsNotEmpty()
  isBlocked: boolean;
}
