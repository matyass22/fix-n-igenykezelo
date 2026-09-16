"use server";

import { revalidatePath } from 'next/cache';
import type { AppointmentStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { statusChange, ticketLogEntry } from '@/lib/ticketLog';
import { idSchema, statusSchema } from '@/lib/validation';

// Státuszváltás naplózva. Ha a jegy nem létezik, vagy már ebben a státuszban van, nem írunk semmit
async function changeStatus(admin: { id: string; email: string }, id: string, status: AppointmentStatus) {
  const ticket = await prisma.appointment.findUnique({ where: { id }, select: { status: true } });
  if (!ticket || ticket.status === status) return;

  await prisma.$transaction([
    prisma.appointment.update({ where: { id }, data: { status } }),
    prisma.ticketEditLog.create({ data: ticketLogEntry(id, admin, 'STATUS', [statusChange(ticket.status, status)]) }),
  ]);

  revalidatePath('/admin/dashboard');
  revalidatePath(`/admin/jegyek/${id}`);
}

// 1. Státusz frissítése
export async function updateTicketStatus(formData: FormData) {
  const admin = await requireAdmin();
  const { id, status } = statusSchema.parse({
    id: formData.get('id'),
    status: formData.get('status'),
  });

  await changeStatus(admin, id, status);
}

// 2. Kuka - Csak átállítja a státuszt 'DELETED'-re (Soft Delete)
export async function deleteTicket(formData: FormData) {
  const admin = await requireAdmin();
  const id = idSchema.parse(formData.get('id'));

  await changeStatus(admin, id, 'DELETED');
}

// 3. Végleges törlés az adatbázisból (Hard Delete); a jegy naplója is törlődik vele.
// Csak a kukában lévő jegy törölhető véglegesen: a művelet visszafordíthatatlan,
// ezért a státuszt a szerveren is ellenőrizzük, nem csak a felületen
export async function hardDeleteTicket(formData: FormData) {
  await requireAdmin();
  const id = idSchema.parse(formData.get('id'));

  await prisma.appointment.deleteMany({
    where: { id, status: 'DELETED' },
  });

  revalidatePath('/admin/dashboard');
}
