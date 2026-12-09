import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Lock, Printer, ShieldCheck } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { getCategoryNames } from '@/lib/categories';
import { formatDateTime, isTicketEditable } from '@/lib/constants';
import { buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import TicketEditForm from './TicketEditForm';
import TicketHistory from './TicketHistory';
import { dashboardHref } from '../../dashboard/tabs';

export const metadata: Metadata = {
  title: 'Jegy',
};

export default async function TicketEditPage({ params }: PageProps<'/admin/jegyek/[id]'>) {
  await requireAdmin();
  const { id } = await params;

  const result = await prisma.appointment.findUnique({
    where: { id },
    include: {
      items: { include: { serviceCatalog: true } },
      logs: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!result) notFound();

  // A napló a szerveren marad, a szerkesztő űrlap csak a jegy adatait kapja meg
  const { logs, ...ticket } = result;
  const editable = isTicketEditable(ticket.status);

  // Hozzáadni bármelyik nem archivált tételt lehet, az ügyfelek elől elrejtettet is
  const [services, categoryNames] = editable
    ? await Promise.all([
        prisma.serviceCatalog.findMany({
          where: { isArchived: false },
          orderBy: [{ category: 'asc' }, { name: 'asc' }],
        }),
        getCategoryNames(),
      ])
    : [[], null];

  return (
    <>
      <PageHeader
        title={editable ? 'Jegy szerkesztése' : 'Jegy előzményei'}
        description={
          <>
            {ticket.guestName} · beküldve: {formatDateTime(ticket.createdAt)}
            {ticket.editedAt && <> · utoljára módosítva: {formatDateTime(ticket.editedAt)}</>}
          </>
        }
        actions={
          <>
            <Link href={dashboardHref(ticket.status)} className={buttonClasses({ variant: 'secondary' })}>
              <ArrowLeft size={18} aria-hidden="true" />
              Vissza a pultra
            </Link>
            <Link href={`/admin/jegyek/${ticket.id}/munkalap`} className={buttonClasses({ variant: 'secondary' })}>
              <Printer size={18} aria-hidden="true" />
              Munkalap
            </Link>
            <Link href={`/admin/jegyek/${ticket.id}/jotallas`} className={buttonClasses({ variant: 'secondary' })}>
              <ShieldCheck size={18} aria-hidden="true" />
              Jótállási jegy
            </Link>
          </>
        }
      />

      {editable && categoryNames ? (
        <TicketEditForm ticket={ticket} services={services} categoryNames={categoryNames} />
      ) : (
        <Card className="flex flex-col items-center p-10 text-center">
          <div className="mb-4 rounded-full bg-slate-100 p-4 text-slate-600">
            <Lock size={32} aria-hidden="true" />
          </div>
          <h2 className="font-sans text-xl font-bold">Ez a jegy nem szerkeszthető</h2>
          <p className="mt-2 max-w-md text-slate-600">
            Lezárt és törölt jegyet nem lehet módosítani. Ha mégis változtatni kell rajta, a diszpécser pulton előbb állítsd vissza folyamatban lévőre.
          </p>
        </Card>
      )}

      <TicketHistory logs={logs} />
    </>
  );
}
