import 'server-only';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import type { SheetData } from './SheetParts';

// A jegy mentett adatai a nyomtatványokhoz (munkalap, jótállási jegy).
// A nyomtatvány száma a jegy azonosítójának utolsó 8 karaktere: az eleje időbélyeg, ezért közeli jegyeknél szinte
// azonos lenne, a vége véletlen. A munkalap és a jótállási jegy száma így azonos, a kettő összekapcsolható
export async function getTicketSheet(id: string) {
  const ticket = await prisma.appointment.findUnique({
    where: { id },
    include: { items: { include: { serviceCatalog: true } } },
  });

  if (!ticket) notFound();

  const data: SheetData = {
    number: ticket.id.slice(-8).toUpperCase(),
    customer: {
      name: ticket.guestName,
      phone: ticket.guestPhone,
      email: ticket.guestEmail,
      address: ticket.address,
    },
    items: ticket.items.map((item) => ({
      id: item.id,
      name: item.serviceCatalog.name,
      quantity: item.quantity,
      unit: item.serviceCatalog.unit,
      unitPrice: item.priceAtBooking,
    })),
  };

  return { guestName: ticket.guestName, data };
}
