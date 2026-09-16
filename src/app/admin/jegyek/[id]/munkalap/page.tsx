import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { buttonClasses } from '@/components/ui/button';
import { WorkSheetScreen } from '@/components/worksheet/WorkSheetScreen';
import { worksheetNumber } from '@/components/worksheet/number';

export const metadata: Metadata = {
  title: 'Munkalap',
};

// A jegy mentett adataival előre kitöltött munkalap
export default async function TicketWorkSheetPage({ params }: PageProps<'/admin/jegyek/[id]/munkalap'>) {
  await requireAdmin();
  const { id } = await params;

  const ticket = await prisma.appointment.findUnique({
    where: { id },
    include: { items: { include: { serviceCatalog: true } } },
  });

  if (!ticket) notFound();

  return (
    <WorkSheetScreen
      title="Munkalap"
      description={<>{ticket.guestName} · a jegy mentett adataival. Ha módosítottad a jegyet, előbb mentsd el.</>}
      backLink={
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
      }}
    />
  );
}
