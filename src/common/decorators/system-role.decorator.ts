import { SetMetadata } from '@nestjs/common';
import { SystemRole } from '@/modules/rbac/enums/permissions.enum';

export const SYSTEM_ROLES_KEY = 'system_roles';

export const RequireSystemRole = (...roles: SystemRole[]) =>
  SetMetadata(SYSTEM_ROLES_KEY, roles);
