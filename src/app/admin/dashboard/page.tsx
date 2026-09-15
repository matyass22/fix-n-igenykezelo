import type { Metadata } from 'next';
import Link from 'next/link';
import { ListChecks } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import DashboardClient from './DashboardClient';
import LogoutButton from '../LogoutButton';

export const metadata: Metadata = {
  title: 'Diszpécser pult',
};

export default async function AdminDashboard() {
  await requireAdmin();

  // Lekérjük az ÖSSZES jegyet, ÉS hozzácsatoljuk a kosár tartalmát!
  const allTickets = await prisma.appointment.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      items: {
        include: {
          serviceCatalog: true, // Ezzel tudjuk meg a munka nevét és egységét (pl. m2, db)
        },
      },
      // Az „Előzmények (n)” linkhez elég a naplóbejegyzések száma
      _count: { select: { logs: true } },
    },
  });

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-5xl mx-auto">

        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Diszpécser Pult</h1>
            <p className="text-slate-500 mt-2">Felmérési és munkavégzési igények kezelése</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin/katalogus"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand hover:bg-brand-hover text-white rounded-xl font-bold transition-colors"
            >
              <ListChecks size={20} aria-hidden="true" />
              Árlista kezelése
            </Link>
            <LogoutButton />
          </div>
        </header>

        <DashboardClient tickets={allTickets} />

      </div>
    </div>
  );
}
