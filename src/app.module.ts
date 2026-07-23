import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { auth } from '@/lib/auth';
import { PrismaModule } from '@/modules/prisma/prisma.module';
import { UserModule } from './modules/user/user.module';
import { BusinessModule } from './modules/business/business.module';

@Module({
  imports: [
    AuthModule.forRoot({ auth }),
    PrismaModule,
    UserModule,
    BusinessModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
