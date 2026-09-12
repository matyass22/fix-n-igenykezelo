"use server";

import { PrismaClient, ServiceCategory } from '@prisma/client';
import { revalidatePath } from 'next/cache';

const prisma = new PrismaClient();

// 1. Új szolgáltatás hozzáadása
export async function addService(formData: FormData) {
  const category = formData.get('category') as ServiceCategory;
  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const price = parseInt(formData.get('price') as string, 10);
  const unit = formData.get('unit') as string; // <-- ITT OLVASSA KI A MÉRTÉKEGYSÉGET

  await prisma.serviceCatalog.create({
    data: {
      category,
      name,
      description: description || null,
      price,
      unit: unit || 'db', // <-- ITT MENTI EL AZ ADATBÁZISBA
      isActive: true,
    },
  });

  revalidatePath('/admin/katalogus');
}

// 2. Szolgáltatás törlése
export async function deleteService(formData: FormData) {
  const id = formData.get('id') as string;
  
  await prisma.serviceCatalog.delete({
    where: { id },
  });

  revalidatePath('/admin/katalogus');
}

// 3. Szolgáltatás ki/be kapcsolása
export async function toggleService(formData: FormData) {
  const id = formData.get('id') as string;
  const isActive = formData.get('isActive') === 'true';

  await prisma.serviceCatalog.update({
    where: { id },
    data: { isActive: !isActive },
  });

  revalidatePath('/admin/katalogus');
}

// 4. Szolgáltatás módosítása (Szerkesztés)
export async function updateService(formData: FormData) {
  const id = formData.get('id') as string;
  const category = formData.get('category') as ServiceCategory;
  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const price = parseInt(formData.get('price') as string, 10);
  const unit = formData.get('unit') as string; // <-- ITT OLVASSA KI A MÉRTÉKEGYSÉGET

  await prisma.serviceCatalog.update({
    where: { id },
    data: {
      category,
      name,
      description: description || null,
      price,
      unit: unit || 'db', // <-- ITT MENTI EL AZ ADATBÁZISBA
    },
  });

  revalidatePath('/admin/katalogus');
}