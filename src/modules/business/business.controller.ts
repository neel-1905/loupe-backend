import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { BusinessService } from './business.service';
import { CreateBusinessDto } from './dto/create-business.dto';
import { UpdateBusinessDto } from './dto/update-business.dto';
import { Session, UserSession } from '@thallesp/nestjs-better-auth';
import { RequirePermissions } from '../rbac/decorators/permissions.decorator';
import { PermissionCode } from '../rbac/enums/permissions.enum';
import { PermissionsGuard } from '../rbac/guards/permissions.guard';

@Controller('business')
@UseGuards(PermissionsGuard)
export class BusinessController {
  constructor(private readonly businessService: BusinessService) {}

  @Post()
  async create(
    @Session() session: UserSession,
    @Body() dto: CreateBusinessDto,
  ) {
    return this.businessService.createBusiness(session.user.id, dto);
  }

  @Get('me')
  @RequirePermissions(PermissionCode.BUSINESS_READ)
  async getMyBusiness(@Session() session: UserSession) {
    return this.businessService.getMyBusiness(session.user.id);
  }

  @Patch('me')
  @RequirePermissions(PermissionCode.BUSINESS_UPDATE)
  async updateMyBusiness(
    @Session() session: UserSession,
    @Body() dto: UpdateBusinessDto,
  ) {
    return this.businessService.updateMyBusiness(session.user.id, dto);
  }
}
