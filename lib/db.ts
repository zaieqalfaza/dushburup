import { PrismaClient } from '@prisma/client'

/**
 * Prisma Client singleton for Vercel serverless.
 * In production, DATABASE_URL is injected via Vercel Environment Variables.
 * No .env file reading needed — Vercel handles it automatically.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query'] : [],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
