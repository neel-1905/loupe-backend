import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SYSTEM_ROLES_KEY } from '../decorators/system-role.decorator';
import { SystemRole } from '@/modules/rbac/enums/permissions.enum';
import { RequestWithUser } from '@/modules/rbac/guards/permissions.guard';

@Injectable()
export class SystemRoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<SystemRole[]>(
      SYSTEM_ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('User not authenticated.');
    }

    console.log('system role', user.systemRole);

    if (!requiredRoles.includes(user.systemRole)) {
      throw new ForbiddenException(
        `This endpoint requires one of the following system roles: ${requiredRoles.join(', ')}`,
      );
    }

    return true;
  }
}
