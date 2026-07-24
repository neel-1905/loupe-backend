export enum SystemRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  USER = 'USER',
}

export enum PermissionCode {
  // Business Profile
  BUSINESS_READ = 'business.read',
  BUSINESS_UPDATE = 'business.update',

  // Role Management
  ROLE_CREATE = 'role.create',
  ROLE_READ = 'role.read',
  ROLE_UPDATE = 'role.update',
  ROLE_DELETE = 'role.delete',

  // Staff Management
  STAFF_CREATE = 'staff.create',
  STAFF_READ = 'staff.read',
  STAFF_UPDATE = 'staff.update',
  STAFF_DELETE = 'staff.delete',

  // Branch Management
  BRANCH_CREATE = 'branch.create',
  BRANCH_READ = 'branch.read',
  BRANCH_UPDATE = 'branch.update',
  BRANCH_DELETE = 'branch.delete',

  // Inventory
  INVENTORY_READ = 'inventory.read',
  INVENTORY_CREATE = 'inventory.create',
  INVENTORY_UPDATE = 'inventory.update',
  INVENTORY_DELETE = 'inventory.delete',

  // Sales
  SALES_READ = 'sales.read',
  SALES_CREATE = 'sales.create',
  SALES_REFUND = 'sales.refund',

  // Customers
  CUSTOMER_READ = 'customer.read',
  CUSTOMER_CREATE = 'customer.create',
  CUSTOMER_UPDATE = 'customer.update',
}
