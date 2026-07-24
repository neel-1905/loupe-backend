import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Injectable()
export class RbacService {
  constructor(private readonly prisma: PrismaService) {}

  async getAllPermissions() {
    const permissions = await this.prisma.permission.findMany({
      orderBy: { module: 'asc' },
    });

    return {
      message: 'Permissions catalog fetched',
      data: permissions,
    };
  }

  async getRolesByBusiness(userId: string) {
    const business = await this.prisma.business.findUnique({
      where: { ownerId: userId },
    });

    if (!business) {
      throw new NotFoundException('Business account not found.');
    }

    const roles = await this.prisma.role.findMany({
      where: {
        OR: [
          { isSystem: true }, // Default system roles (Manager, Staff)
          { businessId: business.id }, // Custom roles created by this business owner
        ],
      },
      include: {
        permissions: {
          include: { permission: true },
        },
      },
    });

    return {
      message: 'Roles fetched successfully',
      data: roles,
    };
  }

  async createRole(userId: string, dto: CreateRoleDto) {
    const business = await this.prisma.business.findUnique({
      where: { ownerId: userId },
    });

    if (!business) {
      throw new NotFoundException('Business account not found.');
    }

    const existingRole = await this.prisma.role.findFirst({
      where: {
        businessId: business.id,
        name: dto.name,
      },
    });

    if (existingRole) {
      throw new ConflictException(`Role "${dto.name}" already exists.`);
    }

    const validPermissions = await this.prisma.permission.findMany({
      where: { code: { in: dto.permissionCodes } },
    });

    if (validPermissions.length !== dto.permissionCodes.length) {
      throw new NotFoundException('Invalid permission code(s) provided.');
    }

    const role = await this.prisma.role.create({
      data: {
        name: dto.name,
        businessId: business.id,
        isSystem: false,
        permissions: {
          create: validPermissions.map((p) => ({
            permissionId: p.id,
          })),
        },
      },
      include: {
        permissions: {
          include: { permission: true },
        },
      },
    });

    return {
      message: 'Custom role created successfully',
      data: role,
    };
  }

  async updateRole(userId: string, roleId: string, dto: UpdateRoleDto) {
    const business = await this.prisma.business.findUnique({
      where: { ownerId: userId },
    });

    if (!business) {
      throw new NotFoundException('Business account not found.');
    }

    const role = await this.prisma.role.findFirst({
      where: { id: roleId, businessId: business.id },
    });

    if (!role) {
      throw new NotFoundException('Role not found or access denied.');
    }

    if (role.isSystem) {
      throw new ForbiddenException('System default roles cannot be edited.');
    }

    if (dto.permissionCodes) {
      const validPermissions = await this.prisma.permission.findMany({
        where: { code: { in: dto.permissionCodes } },
      });

      if (validPermissions.length !== dto.permissionCodes.length) {
        throw new NotFoundException('Invalid permission code(s) provided.');
      }

      await this.prisma.rolePermission.deleteMany({ where: { roleId } });

      await this.prisma.rolePermission.createMany({
        data: validPermissions.map((p) => ({
          roleId,
          permissionId: p.id,
        })),
      });
    }

    const updatedRole = await this.prisma.role.update({
      where: { id: roleId },
      data: { name: dto.name ?? role.name },
      include: {
        permissions: {
          include: { permission: true },
        },
      },
    });

    return {
      message: 'Role updated successfully',
      data: updatedRole,
    };
  }

  async deleteRole(userId: string, roleId: string) {
    const business = await this.prisma.business.findUnique({
      where: { ownerId: userId },
    });

    if (!business) {
      throw new NotFoundException('Business account not found.');
    }

    const role = await this.prisma.role.findFirst({
      where: { id: roleId, businessId: business.id },
    });

    if (!role) {
      throw new NotFoundException('Role not found or access denied.');
    }

    if (role.isSystem) {
      throw new ForbiddenException('System default roles cannot be deleted.');
    }

    await this.prisma.role.delete({ where: { id: roleId } });

    return {
      message: 'Role deleted successfully',
      data: null,
    };
  }
}
