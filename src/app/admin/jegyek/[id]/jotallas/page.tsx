import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { buttonClasses } from '@/components/ui/button';
import { WarrantyCardScreen } from '@/components/worksheet/WarrantyCardScreen';
import { worksheetNumber } from '@/components/worksheet/number';

export const metadata: Metadata = {
  title: 'Jótállási jegy',
};

// A jegy mentett adataival előre kitöltött jótállási jegy. A száma azonos a munkalap számával, így a kettő összekapcsolható
export default async function TicketWarrantyCardPage({ params }: PageProps<'/admin/jegyek/[id]/jotallas'>) {
  await requireAdmin();
  const { id } = await params;

  const ticket = await prisma.appointment.findUnique({
    where: { id },
    include: { items: { include: { serviceCatalog: true } } },
  });

  if (!ticket) notFound();

  return (
    <WarrantyCardScreen
      title="Jótállási jegy"
      description={<>{ticket.guestName} · a jegy mentett adataival. Ha módosítottad a jegyet, előbb mentsd el.</>}
      actions={
        <Link href={`/admin/jegyek/${ticket.id}`} className={buttonClasses({ variant: 'secondary' })}>
          <ArrowLeft size={18} aria-hidden="true" />
          Vissza a jegyhez
        </Link>
      }
      data={{
        number: worksheetNumber(ticket.id),
        customer: {
          name: ticket.guestName,
          phone: ticket.guestPhone,
          address: ticket.address,
        },
        items: ticket.items.map((item) => ({
          id: item.id,
          name: item.serviceCatalog.name,
          quantity: item.quantity,
          unit: item.serviceCatalog.unit,
          unitPrice: item.priceAtBooking,
        })),
      }}
    />
  );
}
