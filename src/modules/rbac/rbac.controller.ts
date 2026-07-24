import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { RbacService } from './rbac.service';
import { Session, UserSession } from '@thallesp/nestjs-better-auth';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { PermissionsGuard } from './guards/permissions.guard';
import { RequirePermissions } from './decorators/permissions.decorator';
import { PermissionCode } from './enums/permissions.enum';

@Controller('rbac')
@UseGuards(PermissionsGuard)
export class RbacController {
  constructor(private readonly rbacService: RbacService) {}

  @Get('permissions')
  @RequirePermissions(PermissionCode.ROLE_READ)
  async getAllPermissions() {
    return this.rbacService.getAllPermissions();
  }

  @Get('roles')
  @RequirePermissions(PermissionCode.ROLE_READ)
  async getMyBusinessRoles(@Session() session: UserSession) {
    return this.rbacService.getRolesByBusiness(session.user.id);
  }

  @Post('roles')
  @RequirePermissions(PermissionCode.ROLE_CREATE)
  async createRole(
    @Session() session: UserSession,
    @Body() dto: CreateRoleDto,
  ) {
    return this.rbacService.createRole(session.user.id, dto);
  }

  @Patch('roles/:id')
  @RequirePermissions(PermissionCode.ROLE_UPDATE)
  async updateRole(
    @Session() session: UserSession,
    @Param('id') roleId: string,
    @Body() dto: UpdateRoleDto,
  ) {
    return this.rbacService.updateRole(session.user.id, roleId, dto);
  }

  @Delete('roles/:id')
  @RequirePermissions(PermissionCode.ROLE_DELETE)
  async deleteRole(
    @Session() session: UserSession,
    @Param('id') roleId: string,
  ) {
    return this.rbacService.deleteRole(session.user.id, roleId);
  }
}
