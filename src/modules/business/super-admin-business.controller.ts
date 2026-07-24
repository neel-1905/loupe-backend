import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { BusinessService } from './business.service';
import { ToggleBlockBusinessDto } from './dto/toggle-block-business.dto';
import { GetBusinessesQueryDto } from './dto/get-businesses-query.dto';
import { SystemRoleGuard } from '@/common/guards/system-role.guard';
import { RequireSystemRole } from '@/common/decorators/system-role.decorator';
import { SystemRole } from '../rbac/enums/permissions.enum';

@Controller('super-admin/business')
@UseGuards(SystemRoleGuard)
@RequireSystemRole(SystemRole.SUPER_ADMIN)
export class SuperAdminBusinessController {
  constructor(private readonly businessService: BusinessService) {}

  @Get()
  async getAll(@Query() query: GetBusinessesQueryDto) {
    return this.businessService.getAllBusinesses(query);
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.businessService.getBusinessByIdForAdmin(id);
  }

  @Patch(':id/block')
  async toggleBlock(
    @Param('id') id: string,
    @Body() dto: ToggleBlockBusinessDto,
  ) {
    return this.businessService.toggleBlockBusiness(id, dto.isBlocked);
  }
}
