import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Session, UserSession } from '@thallesp/nestjs-better-auth';

import { BranchService } from './branch.service';

import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import { BranchQueryDto } from './dto/branch-query.dto';

import { RequirePermissions } from '../rbac/decorators/permissions.decorator';
import { PermissionCode } from '../rbac/enums/permissions.enum';
import { PermissionsGuard } from '../rbac/guards/permissions.guard';

@Controller('branch')
@UseGuards(PermissionsGuard)
export class BranchController {
  constructor(private readonly branchService: BranchService) {}

  @Post()
  @RequirePermissions(PermissionCode.BRANCH_CREATE)
  async create(@Session() session: UserSession, @Body() dto: CreateBranchDto) {
    return this.branchService.createBranch(session.user.id, dto);
  }

  @Get()
  @RequirePermissions(PermissionCode.BRANCH_READ)
  async findAll(
    @Session() session: UserSession,
    @Query() query: BranchQueryDto,
  ) {
    return this.branchService.getBranches(session.user.id, query);
  }

  @Get(':id')
  @RequirePermissions(PermissionCode.BRANCH_READ)
  async findOne(
    @Session() session: UserSession,
    @Param('id') branchId: string,
  ) {
    return this.branchService.getBranchById(session.user.id, branchId);
  }

  @Patch(':id')
  @RequirePermissions(PermissionCode.BRANCH_UPDATE)
  async update(
    @Session() session: UserSession,
    @Param('id') branchId: string,
    @Body() dto: UpdateBranchDto,
  ) {
    return this.branchService.updateBranch(session.user.id, branchId, dto);
  }

  @Delete(':id')
  @RequirePermissions(PermissionCode.BRANCH_DELETE)
  async remove(@Session() session: UserSession, @Param('id') branchId: string) {
    return this.branchService.deleteBranch(session.user.id, branchId);
  }
}
