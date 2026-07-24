import 'dotenv/config';
import { betterAuth, BetterAuthOptions } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { expo } from '@better-auth/expo';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const authConfig: BetterAuthOptions = {
  plugins: [expo()],
  baseURL: process.env.BETTER_AUTH_URL!,
  secret: process.env.BETTER_AUTH_SECRET!,
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  user: {
    modelName: 'user',
    additionalFields: {
      systemRole: {
        type: 'string',
      },
      isBusinessOwner: {
        type: 'boolean',
      },
    },
  },
  trustedOrigins: [
    process.env.BETTER_AUTH_URL!,
    ...(process.env.NODE_ENV === 'development'
      ? [
          'exp://',
          'exp://**',
          'exp://192.168.*.*:*/**',
          'exp://192.168.0.102:8081',
        ]
      : []),
  ],
};

export const auth = betterAuth(authConfig);
