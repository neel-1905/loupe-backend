import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { PermissionCode, SystemRole } from '../enums/permissions.enum';
import { PrismaService } from '../../prisma/prisma.service';

// Import Prisma namespace and types from your generated path
import { Prisma } from '@/generated/prisma/client';
import { BusinessContextService } from '@/modules/business/business-context.service';

export interface AuthenticatedUser {
  id: string;
  email: string;
  systemRole: SystemRole;

  businessId: string;
}

export interface RequestWithUser extends Request {
  user?: AuthenticatedUser;
}

// Strictly type the nested query result WITHOUT needing Prisma.validator
type StaffWithRoleAndPermissions = Prisma.BranchStaffGetPayload<{
  include: {
    role: {
      include: {
        permissions: {
          include: {
            permission: true;
          };
        };
      };
    };
  };
}>;

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
    private readonly businessContextService: BusinessContextService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<
      PermissionCode[]
    >(PERMISSIONS_KEY, [context.getHandler(), context.getClass()]);

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('User not authenticated.');
    }

    // 1. SUPER_ADMIN bypasses all business checks
    if (user.systemRole === SystemRole.SUPER_ADMIN) {
      return true;
    }

    const business = await this.businessContextService.getBusinessForUser(
      user.businessId,
    );

    if (business.ownerId === user.id) {
      return true;
    }

    // 3. For Staff: Read target branch from header
    const rawBranchId = request.headers['x-branch-id'];
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;

    if (!branchId) {
      throw new BadRequestException(
        'Header "x-branch-id" is required for staff operations.',
      );
    }

    // 4. Query staff member's role and permission mapping at branch
    const staffAssignment: StaffWithRoleAndPermissions | null =
      await this.prisma.branchStaff.findFirst({
        where: {
          userId: user.id,
          branchId: branchId,
          isActive: true,
        },
        include: {
          role: {
            include: {
              permissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      });

    if (!staffAssignment) {
      throw new ForbiddenException(
        'You are not an active staff member at this branch.',
      );
    }

    const permissionSet = new Set(
      staffAssignment.role.permissions.map((rp) => rp.permission.code),
    );

    const hasAllPermissions = requiredPermissions.every((required) =>
      permissionSet.has(required),
    );

    if (!hasAllPermissions) {
      throw new ForbiddenException(
        `Insufficient permissions. Required: [${requiredPermissions.join(', ')}]`,
      );
    }

    return true;
  }
}
