import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;
let pool;
let prismaInstance;

function createPrismaClient() {
  if (!connectionString) {
    throw new Error('DATABASE_URL is required to initialize PrismaClient');
  }

  pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);

  return new PrismaClient({ adapter });
}

let prisma;
if (process.env.NODE_ENV === 'production') {
  prisma = createPrismaClient();
} else {
  // Use globalThis to preserve the client across hot-reloads in development
  if (!globalThis._prisma) {
    globalThis._prisma = createPrismaClient();
  }
  prisma = globalThis._prisma;
}

prismaInstance = prisma;

export async function closePrisma() {
  if (prismaInstance) {
    await prismaInstance.$disconnect();
  }

  if (pool) {
    await pool.end();
    pool = undefined;
  }
}

export default prisma;


