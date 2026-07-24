import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { BusinessService } from './business.service';
import { ToggleBlockBusinessDto } from './dto/toggle-block-business.dto';
import { GetBusinessesQueryDto } from './dto/get-businesses-query.dto';

@Controller('super-admin/business')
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
