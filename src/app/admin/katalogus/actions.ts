"use server";

import { PrismaClient, ServiceCategory } from '@prisma/client';
import { revalidatePath } from 'next/cache';

const prisma = new PrismaClient();

export async function addService(formData: FormData) {
  const category = formData.get('category') as ServiceCategory;
  const name = formData.get('name') as string;
  const description = formData.get('description') as string; // <-- ÚJ
  const price = parseInt(formData.get('price') as string, 10);

  await prisma.serviceCatalog.create({
    data: {
      category,
      name,
      description: description || null, // <-- ÚJ: ha üres, null-t mentünk
      price,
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

// 3. Szolgáltatás ki/be kapcsolása (ha pl. átmenetileg nem vállalják)
export async function toggleService(formData: FormData) {
  const id = formData.get('id') as string;
  const currentStatus = formData.get('isActive') === 'true';

  await prisma.serviceCatalog.update({
    where: { id },
    data: { isActive: !currentStatus },
  });

  revalidatePath('/admin/katalogus');
}