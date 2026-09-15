import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Lock } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { formatDateTime, isTicketEditable } from '@/lib/constants';
import LogoutButton from '../../LogoutButton';
import TicketEditForm from './TicketEditForm';
import TicketHistory from './TicketHistory';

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
  const services = editable
    ? await prisma.serviceCatalog.findMany({
        where: { isArchived: false },
        orderBy: [{ category: 'asc' }, { name: 'asc' }],
      })
    : [];

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">

        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">{editable ? 'Jegy szerkesztése' : 'Jegy előzményei'}</h1>
            <p className="text-slate-500 mt-2">
              {ticket.guestName} · beküldve: {formatDateTime(ticket.createdAt)}
              {ticket.editedAt && <> · utoljára módosítva: {formatDateTime(ticket.editedAt)}</>}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/admin/dashboard" className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold transition-colors">
              <ArrowLeft size={20} aria-hidden="true" />
              Vissza a Diszpécser Pultra
            </Link>
            <LogoutButton />
          </div>
        </header>

        {editable ? (
          <TicketEditForm ticket={ticket} services={services} />
        ) : (
          <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center flex flex-col items-center">
            <div className="bg-slate-100 text-slate-600 p-4 rounded-full mb-4">
              <Lock size={32} aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Ez a jegy nem szerkeszthető</h2>
            <p className="text-slate-600 mt-2 max-w-md">
              Lezárt és törölt jegyet nem lehet módosítani. Ha mégis változtatni kell rajta, a diszpécser pulton előbb állítsd vissza folyamatban lévőre.
            </p>
          </div>
        )}

        <TicketHistory logs={logs} />
      </div>
    </div>
  );
}
