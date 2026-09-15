"use server";

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { isTicketEditable } from '@/lib/constants';
import { diffTicket, ticketLogEntry } from '@/lib/ticketLog';
import { getCategoryNames } from '@/lib/categories';
import { ticketUpdateSchema, type TicketUpdateInput } from '@/lib/validation';

export type TicketUpdateResult =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined> };

export async function updateTicket(input: TicketUpdateInput): Promise<TicketUpdateResult> {
  const admin = await requireAdmin();

  const parsed = ticketUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Kérlek, javítsd a hibásan kitöltött mezőket.',
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const data = parsed.data;

  const ticket = await prisma.appointment.findUnique({
    where: { id: data.id },
    include: { items: { include: { serviceCatalog: { select: { name: true } } } } },
  });

  if (!ticket) {
    return { ok: false, message: 'A jegy nem található, lehet, hogy közben törölték.' };
  }
  if (!isTicketEditable(ticket.status)) {
    return { ok: false, message: 'Lezárt vagy törölt jegy nem szerkeszthető.' };
  }

  // Új tétel csak nem archivált árlistaelemből jöhet; a jegyen már szereplő, azóta archivált tétel megmaradhat
  const existingIds = new Set(ticket.items.map((item) => item.serviceItemId));
  const catalog = await prisma.serviceCatalog.findMany({
    where: { id: { in: data.items.map((item) => item.catalogId) } },
    select: { id: true, name: true, isArchived: true },
  });
  const catalogById = new Map(catalog.map((service) => [service.id, service]));

  const hasUnavailableItem = data.items.some((item) => {
    const service = catalogById.get(item.catalogId);
    return !service || (service.isArchived && !existingIds.has(item.catalogId));
  });

  if (hasUnavailableItem) {
    return {
      ok: false,
      message: 'Az egyik kiválasztott szolgáltatás már nem szerepel az árlistában. Frissítsd az oldalt, és próbáld újra.',
    };
  }

  const categoryNames = await getCategoryNames();
  const changes = diffTicket(
    {
      guestName: ticket.guestName,
      guestPhone: ticket.guestPhone,
      guestEmail: ticket.guestEmail,
      address: ticket.address,
      category: ticket.category,
      adminNote: ticket.adminNote,
      items: ticket.items.map((item) => ({
        catalogId: item.serviceItemId,
        name: item.serviceCatalog.name,
        quantity: item.quantity,
        unitPrice: item.priceAtBooking,
      })),
    },
    {
      guestName: data.guestName,
      guestPhone: data.guestPhone,
      guestEmail: data.guestEmail,
      address: data.address,
      category: data.category,
      adminNote: data.adminNote,
      items: data.items.map((item) => ({
        catalogId: item.catalogId,
        name: catalogById.get(item.catalogId)!.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    },
    categoryNames,
  );

  // Változtatás nélküli mentésnél nem írunk semmit, így üres naplóbejegyzés sem keletkezik
  if (changes.length === 0) {
    return { ok: true };
  }

  // Az ügyfél által beküldött végösszeget az első módosítás előtt rögzítjük, később már nem írjuk felül
  const originalTotal = ticket.originalTotal
    ?? ticket.items.reduce((sum, item) => sum + item.priceAtBooking * item.quantity, 0);

  try {
    // Egy tranzakcióban: vagy a módosítás és a naplóbejegyzés is elmentődik, vagy egyik sem
    await prisma.$transaction([
      prisma.appointmentItem.deleteMany({ where: { appointmentId: ticket.id } }),
      prisma.appointment.update({
        // A státuszfeltétel kiszűri, ha közben valaki lezárta a jegyet
        where: { id: ticket.id, status: { in: ['PENDING', 'IN_PROGRESS'] } },
        data: {
          guestName: data.guestName,
          guestPhone: data.guestPhone,
          guestEmail: data.guestEmail,
          address: data.address,
          category: data.category,
          adminNote: data.adminNote,
          originalTotal,
          editedAt: new Date(),
          items: {
            create: data.items.map((item) => ({
              quantity: item.quantity,
              priceAtBooking: item.unitPrice,
              serviceCatalog: { connect: { id: item.catalogId } },
            })),
          },
        },
      }),
      prisma.ticketEditLog.create({ data: ticketLogEntry(ticket.id, admin, 'EDIT', changes) }),
    ]);
  } catch (error) {
    console.error('Jegy mentése sikertelen:', error);
    return { ok: false, message: 'Nem sikerült menteni. Lehet, hogy a jegyet közben lezárták vagy törölték. Frissítsd az oldalt.' };
  }

  revalidatePath('/admin/dashboard');
  revalidatePath(`/admin/jegyek/${ticket.id}`);
  return { ok: true };
}
