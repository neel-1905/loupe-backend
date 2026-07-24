import { IsString, IsArray, IsEnum, ArrayNotEmpty } from 'class-validator';
import { PermissionCode } from '../enums/permissions.enum';

export class CreateRoleDto {
  @IsString()
  name: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(PermissionCode, { each: true })
  permissionCodes: PermissionCode[];
}
