import 'server-only';
import { PrismaClient } from '@prisma/client';

// Egyetlen közös példány: dev módban a hot reload különben minden mentéskor új kapcsolatkészletet nyitna a Neon felé
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
