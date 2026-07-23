import { Module } from '@nestjs/common';
import { BusinessService } from './business.service';
import { BusinessController } from './business.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { SuperAdminBusinessController } from './super-admin-business.controller';

@Module({
  controllers: [BusinessController, SuperAdminBusinessController],
  providers: [BusinessService],
  exports: [BusinessService],
  imports: [PrismaModule],
})
export class BusinessModule {}
