import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { BusinessService } from './business.service';
import { CreateBusinessDto } from './dto/create-business.dto';
import { UpdateBusinessDto } from './dto/update-business.dto';
import { Session, UserSession } from '@thallesp/nestjs-better-auth';

@Controller('business')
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
  async getMyBusiness(@Session() session: UserSession) {
    return this.businessService.getMyBusiness(session.user.id);
  }

  @Patch('me')
  async updateMyBusiness(
    @Session() session: UserSession,
    @Body() dto: UpdateBusinessDto,
  ) {
    return this.businessService.updateMyBusiness(session.user.id, dto);
  }
}
