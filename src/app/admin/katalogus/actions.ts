"use server";

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { idSchema, serviceSchema } from '@/lib/validation';

// A beküldött nyers értékek: sikertelen mentésnél ezekkel töltjük vissza az űrlapot,
// mert a React az action után a mezőket az alapértékükre állítja
export type ServiceValues = {
  category: string;
  name: string;
  description: string;
  price: string;
  unit: string;
};

export type ServiceFormState =
  | { status: 'idle' }
  | { status: 'success'; message: string }
  | { status: 'error'; message: string; fieldErrors?: Record<string, string[] | undefined>; values: ServiceValues };

// Az árlista változása az ügyféloldali varázslóban is azonnal látszódjon
function revalidateCatalog() {
  revalidatePath('/admin/katalogus');
  revalidatePath('/felmeres');
}

const textValue = (value: FormDataEntryValue | null) => (typeof value === 'string' ? value : '');

function readValues(formData: FormData): ServiceValues {
  return {
    category: textValue(formData.get('category')),
    name: textValue(formData.get('name')),
    description: textValue(formData.get('description')),
    price: textValue(formData.get('price')),
    unit: textValue(formData.get('unit')),
  };
}

function invalidState(error: z.ZodError, values: ServiceValues): ServiceFormState {
  return {
    status: 'error',
    message: 'Nem sikerült menteni, javítsd a hibás mezőket.',
    fieldErrors: z.flattenError(error).fieldErrors,
    values,
  };
}

// 1. Új szolgáltatás hozzáadása
export async function addService(_prev: ServiceFormState, formData: FormData): Promise<ServiceFormState> {
  await requireAdmin();

  const values = readValues(formData);
  const parsed = serviceSchema.safeParse(values);
  if (!parsed.success) return invalidState(parsed.error, values);

  try {
    await prisma.serviceCatalog.create({
      data: { ...parsed.data, isActive: true },
    });
  } catch (error) {
    console.error('Árlista tétel létrehozása sikertelen:', error);
    return { status: 'error', message: 'Nem sikerült menteni. Próbáld újra.', values };
  }

  revalidateCatalog();
  return { status: 'success', message: `Hozzáadva: ${parsed.data.name}` };
}

// 2. Törlés: ha már szerepelt megrendelésben, csak archiváljuk
export async function deleteService(formData: FormData) {
  await requireAdmin();
  const id = idSchema.parse(formData.get('id'));

  const usageCount = await prisma.appointmentItem.count({
    where: { serviceItemId: id }
  });

  if (usageCount > 0) {
    // Ha már használták, akkor végleg elrejtjük (archiváljuk)
    await prisma.serviceCatalog.update({
      where: { id },
      data: {
        isActive: false,
        isArchived: true
      }
    });
  } else {
    // Ha sosem használták, ténylegesen töröljük az adatbázisból
    await prisma.serviceCatalog.delete({
      where: { id },
    });
  }

  revalidateCatalog();
}

// 3. Szolgáltatás ki/be kapcsolása (az aktuális állapotot az adatbázisból olvassuk)
export async function toggleService(formData: FormData) {
  await requireAdmin();
  const id = idSchema.parse(formData.get('id'));

  const service = await prisma.serviceCatalog.findUnique({
    where: { id },
    select: { isActive: true },
  });
  if (!service) return;

  await prisma.serviceCatalog.update({
    where: { id },
    data: { isActive: !service.isActive },
  });

  revalidateCatalog();
}

// 4. Szolgáltatás módosítása (Szerkesztés)
export async function updateService(_prev: ServiceFormState, formData: FormData): Promise<ServiceFormState> {
  await requireAdmin();

  const values = readValues(formData);
  const id = idSchema.safeParse(formData.get('id'));
  if (!id.success) return { status: 'error', message: 'Ismeretlen tétel. Frissítsd az oldalt.', values };

  const parsed = serviceSchema.safeParse(values);
  if (!parsed.success) return invalidState(parsed.error, values);

  try {
    // Archivált tétel nem szerkeszthető (az árlistában már nem is látszik)
    await prisma.serviceCatalog.update({
      where: { id: id.data, isArchived: false },
      data: parsed.data,
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return { status: 'error', message: 'Ez a tétel időközben törlődött. Frissítsd az oldalt.', values };
    }
    console.error('Árlista tétel mentése sikertelen:', error);
    return { status: 'error', message: 'Nem sikerült menteni. Próbáld újra.', values };
  }

  revalidateCatalog();
  return { status: 'success', message: `Mentve: ${parsed.data.name}` };
}
