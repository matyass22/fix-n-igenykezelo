"use server";

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { formText, idSchema, serviceSchema, type FormState } from '@/lib/validation';

// A beküldött nyers értékek, sikertelen mentésnél ezekkel töltjük vissza az űrlapot
export type ServiceValues = {
  category: string;
  name: string;
  description: string;
  price: string;
  unit: string;
};

export type ServiceFormState = FormState<ServiceValues>;

// Az árlista változása az ügyféloldali varázslóban is azonnal látszódjon
function revalidateCatalog() {
  revalidatePath('/admin/katalogus');
  revalidatePath('/felmeres');
}

function readValues(formData: FormData): ServiceValues {
  return {
    category: formText(formData.get('category')),
    name: formText(formData.get('name')),
    description: formText(formData.get('description')),
    price: formText(formData.get('price')),
    unit: formText(formData.get('unit')),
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

export async function addService(_prev: ServiceFormState, formData: FormData): Promise<ServiceFormState> {
  await requireAdmin();

  const values = readValues(formData);
  const parsed = serviceSchema.safeParse(values);
  if (!parsed.success) return invalidState(parsed.error, values);

  try {
    await prisma.serviceCatalog.create({ data: parsed.data });
  } catch (error) {
    console.error('Árlista tétel létrehozása sikertelen:', error);
    return { status: 'error', message: 'Nem sikerült menteni. Próbáld újra.', values };
  }

  revalidateCatalog();
  return { status: 'success', message: `Hozzáadva: ${parsed.data.name}` };
}

// Ha a tétel már szerepelt igényben, csak archiváljuk (a régi jegyek hivatkoznak rá), egyébként töröljük
export async function deleteService(formData: FormData) {
  await requireAdmin();
  const id = idSchema.parse(formData.get('id'));

  const usageCount = await prisma.appointmentItem.count({ where: { serviceItemId: id } });

  if (usageCount > 0) {
    await prisma.serviceCatalog.update({ where: { id }, data: { isActive: false, isArchived: true } });
  } else {
    await prisma.serviceCatalog.delete({ where: { id } });
  }

  revalidateCatalog();
}

// Ki/be kapcsolás az árkalkulátorban (az aktuális állapotot az adatbázisból olvassuk)
export async function toggleService(formData: FormData) {
  await requireAdmin();
  const id = idSchema.parse(formData.get('id'));

  const service = await prisma.serviceCatalog.findUnique({ where: { id }, select: { isActive: true } });
  if (!service) return;

  await prisma.serviceCatalog.update({ where: { id }, data: { isActive: !service.isActive } });

  revalidateCatalog();
}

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
