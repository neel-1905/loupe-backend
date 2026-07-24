import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BusinessContextService {
  constructor(private readonly prisma: PrismaService) {}

  async getBusinessForUser(userId: string) {
    // 1. Is the user the owner?
    const ownedBusiness = await this.prisma.business.findUnique({
      where: {
        ownerId: userId,
      },
    });

    if (ownedBusiness) {
      return ownedBusiness;
    }

    // 2. Otherwise derive from BranchStaff
    const staffAssignment = await this.prisma.branchStaff.findFirst({
      where: {
        userId,
        isActive: true,
      },
      include: {
        branch: {
          include: {
            business: true,
          },
        },
      },
    });

    if (staffAssignment) {
      return staffAssignment.branch.business;
    }

    throw new NotFoundException('Business account not found.');
  }
}
