import type { Prisma } from '@prisma/client';

// Jegy + tételek + katalógus: a diszpécser pult és a szerkesztő oldal is ezt használja
export type TicketWithItems = Prisma.AppointmentGetPayload<{
  include: { items: { include: { serviceCatalog: true } } };
}>;

// A diszpécser pult lekérdezésének pontos típusa: a fentiek + a naplóbejegyzések száma
export type DashboardTicket = Prisma.AppointmentGetPayload<{
  include: { items: { include: { serviceCatalog: true } }; _count: { select: { logs: true } } };
}>;
