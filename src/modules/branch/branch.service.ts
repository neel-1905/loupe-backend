import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@/generated/prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { BusinessContextService } from '../business/business-context.service';

import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import { BranchQueryDto } from './dto/branch-query.dto';

@Injectable()
export class BranchService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly businessContextService: BusinessContextService,
  ) {}

  async createBranch(userId: string, dto: CreateBranchDto) {
    const business =
      await this.businessContextService.getBusinessForUser(userId);

    const existingBranch = await this.prisma.branch.findFirst({
      where: {
        businessId: business.id,
        name: dto.name,
      },
    });

    if (existingBranch) {
      throw new BadRequestException('A branch with this name already exists.');
    }

    const branchCount = await this.prisma.branch.count({
      where: {
        businessId: business.id,
      },
    });

    const code = `BR${String(branchCount + 1).padStart(3, '0')}`;

    const branch = await this.prisma.branch.create({
      data: {
        name: dto.name,
        address: dto.address,
        phone: dto.phone,
        code,
        businessId: business.id,
      },
    });

    return {
      message: 'Branch created successfully',
      data: branch,
    };
  }

  async getBranches(userId: string, query: BranchQueryDto) {
    const business =
      await this.businessContextService.getBusinessForUser(userId);

    const {
      page = 1,
      limit = 20,
      search,
      sortBy = 'createdAt',
      sortOrder = 'asc',
      skip,
    } = query;

    const where: Prisma.BranchWhereInput = {
      businessId: business.id,
    };

    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          code: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          address: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          phone: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.branch.count({
        where,
      }),

      this.prisma.branch.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
    ]);

    return {
      message: 'Branches fetched successfully',
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getBranchById(userId: string, branchId: string) {
    const business =
      await this.businessContextService.getBusinessForUser(userId);

    const branch = await this.prisma.branch.findFirst({
      where: {
        id: branchId,
        businessId: business.id,
      },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found.');
    }

    return {
      message: 'Branch fetched successfully',
      data: branch,
    };
  }

  async updateBranch(userId: string, branchId: string, dto: UpdateBranchDto) {
    const business =
      await this.businessContextService.getBusinessForUser(userId);

    const branch = await this.prisma.branch.findFirst({
      where: {
        id: branchId,
        businessId: business.id,
      },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found.');
    }

    if (dto.name && dto.name !== branch.name) {
      const existingBranch = await this.prisma.branch.findFirst({
        where: {
          businessId: business.id,
          name: dto.name,
          NOT: {
            id: branch.id,
          },
        },
      });

      if (existingBranch) {
        throw new BadRequestException(
          'A branch with this name already exists.',
        );
      }
    }

    const updatedBranch = await this.prisma.branch.update({
      where: {
        id: branch.id,
      },
      data: {
        name: dto.name,
        address: dto.address,
        phone: dto.phone,
      },
    });

    return {
      message: 'Branch updated successfully',
      data: updatedBranch,
    };
  }

  async deleteBranch(userId: string, branchId: string) {
    const business =
      await this.businessContextService.getBusinessForUser(userId);

    const branch = await this.prisma.branch.findFirst({
      where: {
        id: branchId,
        businessId: business.id,
      },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found.');
    }

    await this.prisma.branch.delete({
      where: {
        id: branch.id,
      },
    });

    return {
      message: 'Branch deleted successfully',
      data: null,
    };
  }
}
