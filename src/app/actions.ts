"use server";

import { PrismaClient } from '@prisma/client';
import { redirect } from 'next/navigation';

const prisma = new PrismaClient();

export async function createTicket(formData: FormData) {
  const name = formData.get('name') as string;
  const phone = formData.get('phone') as string;
  const address = formData.get('address') as string;
  const description = formData.get('description') as string;
  const rawCategory = formData.get('kategoria') as string;

  const categoryMap: Record<string, any> = {
    'villany': 'VILLANYSZERELES',
    'viz': 'GEPESZET_VIZ',
    'lakatos': 'SZERKEZETLAKATOLAS',
    'alpin': 'ALPINTECHNIKA',
    'hazmesterimunkak': 'HAZMESTERI_KARBANTARTAS',
    'kert': 'KERTRENDEZES',
    'klima': 'KLIMATISZTITAS',
    'felujitas': 'FELUJITAS',
    'bontas': 'BONTAS'
  };

  const mappedCategory = rawCategory ? categoryMap[rawCategory] : null;

  await prisma.appointment.create({
    data: {
      guestName: name,
      guestPhone: phone,
      address: address,
      description: description,
      category: mappedCategory,
      status: 'PENDING'
    }
  });

  redirect('/?siker=igaz');
}