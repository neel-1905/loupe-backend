import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBusinessDto } from './dto/create-business.dto';
import { UpdateBusinessDto } from './dto/update-business.dto';
import { GetBusinessesQueryDto } from './dto/get-businesses-query.dto';
import { Prisma } from '@/generated/prisma/client';

@Injectable()
export class BusinessService {
  constructor(private readonly prisma: PrismaService) {}

  async createBusiness(userId: string, dto: CreateBusinessDto) {
    const existingBusiness = await this.prisma.business.findUnique({
      where: { ownerId: userId },
    });

    if (existingBusiness) {
      throw new ConflictException('You already own an active business.');
    }

    const business = await this.prisma.business.create({
      data: {
        ...dto,
        ownerId: userId,
      },
    });

    return {
      message: 'Business account created successfully',
      data: business,
    };
  }

  async getMyBusiness(userId: string) {
    const business = await this.prisma.business.findUnique({
      where: { ownerId: userId },
    });

    if (!business) {
      throw new NotFoundException('No business found for this account.');
    }

    if (business.isBlocked) {
      throw new ForbiddenException('This business account has been suspended.');
    }

    return {
      message: 'Business profile fetched successfully',
      data: business,
    };
  }

  async updateMyBusiness(userId: string, dto: UpdateBusinessDto) {
    const business = await this.prisma.business.findUnique({
      where: { ownerId: userId },
    });

    if (!business) {
      throw new NotFoundException('Business not found.');
    }

    const updatedBusiness = await this.prisma.business.update({
      where: { ownerId: userId },
      data: { ...dto },
    });

    return {
      message: 'Business updated successfully',
      data: updatedBusiness,
    };
  }

  // ==========================================
  // SUPER ADMIN METHODS
  // ==========================================

  async getAllBusinesses(query: GetBusinessesQueryDto) {
    const {
      page = 1,
      limit = 20,
      search,
      isBlocked,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      skip,
    } = query;

    const where: Prisma.BusinessWhereInput = {};

    if (isBlocked !== undefined) {
      where.isBlocked = isBlocked;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { legalName: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.business.count({ where }),
      this.prisma.business.findMany({
        where,
        skip,
        take: limit,
        include: {
          owner: { select: { id: true, name: true, email: true } },
        },
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
    ]);

    return {
      message: 'Businesses fetched successfully',
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getBusinessByIdForAdmin(id: string) {
    const business = await this.prisma.business.findUnique({
      where: { id },
      include: { owner: true },
    });

    if (!business) {
      throw new NotFoundException('Business not found.');
    }

    return {
      message: 'Business details fetched successfully',
      data: business,
    };
  }

  async toggleBlockBusiness(id: string, isBlocked: boolean) {
    const updatedBusiness = await this.prisma.business.update({
      where: { id },
      data: { isBlocked },
    });

    return {
      message: isBlocked
        ? 'Business suspended successfully'
        : 'Business unblocked successfully',
      data: updatedBusiness,
    };
  }
}
