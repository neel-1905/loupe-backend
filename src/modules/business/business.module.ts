import { Module } from '@nestjs/common';
import { BusinessService } from './business.service';
import { BusinessController } from './business.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { SuperAdminBusinessController } from './super-admin-business.controller';
import { BusinessContextService } from './business-context.service';

@Module({
  controllers: [BusinessController, SuperAdminBusinessController],
  providers: [BusinessService, BusinessContextService],
  exports: [BusinessService, BusinessContextService],
  imports: [PrismaModule],
})
export class BusinessModule {}
