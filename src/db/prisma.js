import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client.ts';
import { config } from '../config/env.js';

if (!config.databaseUrl) {
  throw new Error('DATABASE_URL is not set. Check your .env file.');
}

const adapter = new PrismaPg({ connectionString: config.databaseUrl });

export const prisma = new PrismaClient({ adapter });