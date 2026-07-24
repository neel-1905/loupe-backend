import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, SystemRole } from '../../src/generated/prisma/client';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL as string,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  // Update your existing user account to SUPER_ADMIN
  const myUser = await prisma.user.update({
    where: { email: 'neel@gmail.com' }, // Put your exact account email here
    data: {
      systemRole: SystemRole.SUPER_ADMIN,
    },
  });

  console.log(`Updated ${myUser.email} systemRole to ${myUser.systemRole}`);
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
