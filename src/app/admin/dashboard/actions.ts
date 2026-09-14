"use server";

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { idSchema, statusSchema } from '@/lib/validation';

// 1. Státusz frissítése
export async function updateTicketStatus(formData: FormData) {
  await requireAdmin();
  const { id, status } = statusSchema.parse({
    id: formData.get('id'),
    status: formData.get('status'),
  });

  await prisma.appointment.update({
    where: { id },
    data: { status },
  });

  revalidatePath('/admin/dashboard');
}

// 2. Kuka - Csak átállítja a státuszt 'DELETED'-re (Soft Delete)
export async function deleteTicket(formData: FormData) {
  await requireAdmin();
  const id = idSchema.parse(formData.get('id'));

  await prisma.appointment.update({
    where: { id },
    data: { status: 'DELETED' },
  });

  revalidatePath('/admin/dashboard');
}

// 3. Végleges törlés az adatbázisból (Hard Delete)
export async function hardDeleteTicket(formData: FormData) {
  await requireAdmin();
  const id = idSchema.parse(formData.get('id'));

  await prisma.appointment.delete({
    where: { id },
  });

  revalidatePath('/admin/dashboard');
}
