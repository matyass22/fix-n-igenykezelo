"use server";

import { PrismaClient } from '@prisma/client';
import { redirect } from 'next/navigation';

const prisma = new PrismaClient();

export type WizardData = {
  guestName: string;
  guestPhone: string;
  address: string;
  description: string;
  items: {
    catalogId: string;
    quantity: number;
    priceAtBooking: number;
  }[];
};

export async function submitAppointment(data: WizardData) {
  // 1. Létrehozzuk a jegyet (Appointment) ÉS a hozzá tartozó tételeket (AppointmentItem)
  await prisma.appointment.create({
    data: {
      guestName: data.guestName,
      guestPhone: data.guestPhone,
      address: data.address,
      description: data.description,
      status: 'PENDING',
      
      // ITT VAN A JAVÍTÁS: A 'connect' segítségével kötjük össze az adatbázisban
      items: {
        create: data.items.map((item) => ({
          quantity: item.quantity,
          priceAtBooking: item.priceAtBooking,
          serviceCatalog: {
            connect: {
              id: item.catalogId
            }
          }
        })),
      },
    },
  });


}