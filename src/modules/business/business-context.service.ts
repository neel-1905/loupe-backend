import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BusinessContextService {
  constructor(private prisma: PrismaService) {}

  async getOwnedBusiness(userId: string) {
    const business = await this.prisma.business.findUnique({
      where: {
        ownerId: userId,
      },
    });

    if (!business) {
      throw new NotFoundException('Business account not found.');
    }

    return business;
  }
}
