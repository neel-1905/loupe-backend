import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../src/generated/prisma/client';
import { PermissionCode } from '../../src/modules/rbac/enums/permissions.enum';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL as string,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  // 1. Seed System Permissions Catalog
  const permissionsList = [
    {
      code: PermissionCode.BUSINESS_READ,
      module: 'BUSINESS',
      description: 'View business details',
    },
    {
      code: PermissionCode.BUSINESS_UPDATE,
      module: 'BUSINESS',
      description: 'Update business profile',
    },
    {
      code: PermissionCode.ROLE_CREATE,
      module: 'ROLES',
      description: 'Create custom roles',
    },
    {
      code: PermissionCode.ROLE_READ,
      module: 'ROLES',
      description: 'View available roles',
    },
    {
      code: PermissionCode.ROLE_UPDATE,
      module: 'ROLES',
      description: 'Update custom roles',
    },
    {
      code: PermissionCode.ROLE_DELETE,
      module: 'ROLES',
      description: 'Delete custom roles',
    },
    {
      code: PermissionCode.STAFF_CREATE,
      module: 'STAFF',
      description: 'Add branch staff',
    },
    {
      code: PermissionCode.STAFF_READ,
      module: 'STAFF',
      description: 'View branch staff',
    },
    {
      code: PermissionCode.STAFF_UPDATE,
      module: 'STAFF',
      description: 'Update branch staff',
    },
    {
      code: PermissionCode.STAFF_DELETE,
      module: 'STAFF',
      description: 'Remove branch staff',
    },
    {
      code: PermissionCode.BRANCH_CREATE,
      module: 'BRANCH',
      description: 'Create branches',
    },
    {
      code: PermissionCode.BRANCH_READ,
      module: 'BRANCH',
      description: 'View branch details',
    },
    {
      code: PermissionCode.BRANCH_UPDATE,
      module: 'BRANCH',
      description: 'Update branch details',
    },
    {
      code: PermissionCode.INVENTORY_READ,
      module: 'INVENTORY',
      description: 'View inventory items',
    },
    {
      code: PermissionCode.INVENTORY_CREATE,
      module: 'INVENTORY',
      description: 'Add inventory items',
    },
    {
      code: PermissionCode.INVENTORY_UPDATE,
      module: 'INVENTORY',
      description: 'Update inventory items',
    },
    {
      code: PermissionCode.INVENTORY_DELETE,
      module: 'INVENTORY',
      description: 'Delete inventory items',
    },
    {
      code: PermissionCode.SALES_READ,
      module: 'SALES',
      description: 'View sales records',
    },
    {
      code: PermissionCode.SALES_CREATE,
      module: 'SALES',
      description: 'Create invoices and sales',
    },
    {
      code: PermissionCode.SALES_REFUND,
      module: 'SALES',
      description: 'Process sales refunds',
    },
    {
      code: PermissionCode.CUSTOMER_READ,
      module: 'CUSTOMER',
      description: 'View customer information',
    },
    {
      code: PermissionCode.CUSTOMER_CREATE,
      module: 'CUSTOMER',
      description: 'Create customers',
    },
    {
      code: PermissionCode.CUSTOMER_UPDATE,
      module: 'CUSTOMER',
      description: 'Update customer details',
    },
  ];

  for (const perm of permissionsList) {
    await prisma.permission.upsert({
      where: { code: perm.code },
      update: {},
      create: perm,
    });
  }

  const dbPermissions = await prisma.permission.findMany();
  const permMap = new Map(dbPermissions.map((p) => [p.code, p.id]));

  // 2. System Default Role Definitions
  const systemRoles = [
    {
      name: 'Manager',
      permissionCodes: [
        PermissionCode.BUSINESS_READ,
        PermissionCode.BRANCH_READ,
        PermissionCode.STAFF_READ,
        PermissionCode.INVENTORY_READ,
        PermissionCode.INVENTORY_CREATE,
        PermissionCode.INVENTORY_UPDATE,
        PermissionCode.SALES_READ,
        PermissionCode.SALES_CREATE,
        PermissionCode.CUSTOMER_READ,
        PermissionCode.CUSTOMER_CREATE,
        PermissionCode.CUSTOMER_UPDATE,
      ],
    },
    {
      name: 'Staff',
      permissionCodes: [
        PermissionCode.BRANCH_READ,
        PermissionCode.INVENTORY_READ,
        PermissionCode.SALES_READ,
        PermissionCode.SALES_CREATE,
        PermissionCode.CUSTOMER_READ,
        PermissionCode.CUSTOMER_CREATE,
      ],
    },
  ];

  // 3. Seed Default System Roles (businessId = null, isSystem = true)
  for (const systemRole of systemRoles) {
    // Find existing system default role by name and isSystem flag
    let role = await prisma.role.findFirst({
      where: {
        name: systemRole.name,
        isSystem: true,
        businessId: null,
      },
    });

    if (!role) {
      role = await prisma.role.create({
        data: {
          name: systemRole.name,
          isSystem: true,
          businessId: null,
        },
      });
    }

    // Attach permissions
    for (const code of systemRole.permissionCodes) {
      const permissionId = permMap.get(code);
      if (permissionId) {
        await prisma.rolePermission.upsert({
          where: {
            roleId_permissionId: {
              roleId: role.id,
              permissionId,
            },
          },
          update: {},
          create: {
            roleId: role.id,
            permissionId,
          },
        });
      }
    }
  }

  console.log(
    'Seeded permissions catalog and system default roles (Manager, Staff).',
  );
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
