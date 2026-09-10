"use server";

import { PrismaClient, AppointmentStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';

const prisma = new PrismaClient();

// 1. Státusz frissítése (Ez marad a régi)
export async function updateTicketStatus(formData: FormData) {
  const id = formData.get('id') as string;
  const status = formData.get('status') as AppointmentStatus;

  await prisma.appointment.update({
    where: { id },
    data: { status },
  });

  revalidatePath('/admin/dashboard');
}

// 2. MÓDOSÍTOTT: Kuka - Csak átállítja a státuszt 'DELETED'-re (Soft Delete)
export async function deleteTicket(formData: FormData) {
  const id = formData.get('id') as string;

  await prisma.appointment.update({
    where: { id },
    // A 'as any' most segít, amíg a TypeScript fel nem ismeri az új státuszt
    data: { status: 'DELETED' as any }, 
  });

  revalidatePath('/admin/dashboard');
}

// 3. ÚJ: Végleges törlés az adatbázisból (Hard Delete)
export async function hardDeleteTicket(formData: FormData) {
  const id = formData.get('id') as string;

  await prisma.appointment.delete({
    where: { id },
  });

  revalidatePath('/admin/dashboard');
}