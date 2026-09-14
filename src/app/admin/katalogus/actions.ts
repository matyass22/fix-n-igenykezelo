"use server";

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { idSchema, serviceSchema } from '@/lib/validation';

// Az árlista változása az ügyféloldali varázslóban is azonnal látszódjon
function revalidateCatalog() {
  revalidatePath('/admin/katalogus');
  revalidatePath('/felmeres');
}

function parseService(formData: FormData) {
  return serviceSchema.parse({
    category: formData.get('category'),
    name: formData.get('name'),
    description: formData.get('description') ?? '',
    price: formData.get('price'),
    unit: formData.get('unit'),
  });
}

// 1. Új szolgáltatás hozzáadása
export async function addService(formData: FormData) {
  await requireAdmin();
  const data = parseService(formData);

  await prisma.serviceCatalog.create({
    data: { ...data, isActive: true },
  });

  revalidateCatalog();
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
export async function updateService(formData: FormData) {
  await requireAdmin();
  const id = idSchema.parse(formData.get('id'));
  const data = parseService(formData);

  await prisma.serviceCatalog.update({
    where: { id },
    data,
  });

  revalidateCatalog();
}
