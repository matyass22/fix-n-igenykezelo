"use server";

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { appointmentSchema, type AppointmentInput } from '@/lib/validation';
import { looksAutomated, DUPLICATE_WINDOW_MS, MAX_PER_PHONE_PER_DAY, type SubmitGuard } from '@/lib/spam';

export type SubmitResult =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined> };

export async function submitAppointment(input: AppointmentInput, guard?: SubmitGuard): Promise<SubmitResult> {
  // Automata beküldés: nem mentünk, de sikert jelzünk vissza, hogy a bot ne tudja belőni a szűrőt
  if (looksAutomated(guard)) {
    console.warn('Automata beküldés blokkolva a felmérés űrlapon.');
    return { ok: true };
  }

  const parsed = appointmentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Kérjük, javítsa a hibásan kitöltött mezőket.',
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const data = parsed.data;
  const items = data.mode === 'WIZARD' ? data.items : [];

  // Ugyanaz az igény néhány percen belül (dupla kattintás vagy újraküldés): nem hozunk létre másodikat
  const duplicate = await prisma.appointment.findFirst({
    where: {
      guestPhone: data.guestPhone,
      description: data.description,
      createdAt: { gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
    },
    select: { id: true },
  });
  if (duplicate) return { ok: true };

  // Napi felső határ telefonszámonként, hogy egy forrás ne tudja teleszórni a pultot
  const todayCount = await prisma.appointment.count({
    where: {
      guestPhone: data.guestPhone,
      createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    },
  });
  if (todayCount >= MAX_PER_PHONE_PER_DAY) {
    return {
      ok: false,
      message: 'Erről a telefonszámról ma már több igény érkezett. Kérjük, hívjon minket a további egyeztetéshez.',
    };
  }

  // Az árat és a kategóriát a katalógusból vesszük, a kliens által küldött adatban nem bízunk
  const catalogIds = items.map((item) => item.catalogId);
  const catalog = await prisma.serviceCatalog.findMany({
    where: { id: { in: catalogIds }, isActive: true, isArchived: false },
    select: { id: true, price: true, category: true },
  });

  if (catalog.length !== catalogIds.length) {
    return {
      ok: false,
      message: 'A kiválasztott munkák egyike már nem elérhető. Kérjük, frissítse az oldalt, és próbálja újra.',
    };
  }

  const catalogById = new Map(catalog.map((service) => [service.id, service]));
  const categories = new Set(catalog.map((service) => service.category));

  // Hibabejelentésnél az ügyfél választja; kosárnál akkor egyértelmű, ha minden tétel egy szakágba esik
  const category = data.mode === 'SIMPLE'
    ? data.category
    : categories.size === 1 ? [...categories][0] : null;

  await prisma.appointment.create({
    data: {
      guestName: data.guestName,
      guestEmail: data.guestEmail,
      guestPhone: data.guestPhone,
      address: data.address,
      description: data.description,
      category,
      status: 'PENDING',
      items: {
        create: items.map((item) => ({
          quantity: item.quantity,
          priceAtBooking: catalogById.get(item.catalogId)!.price,
          serviceCatalog: {
            connect: { id: item.catalogId },
          },
        })),
      },
    },
  });

  revalidatePath('/admin/dashboard');
  return { ok: true };
}
