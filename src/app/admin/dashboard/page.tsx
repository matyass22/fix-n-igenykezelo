import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { getCategoryNames } from '@/lib/categories';
import { PageHeader } from '@/components/ui/PageHeader';
import DashboardClient from './DashboardClient';

export const metadata: Metadata = {
  title: 'Diszpécser pult',
};

export default async function AdminDashboard() {
  await requireAdmin();

  const [allTickets, categoryNames] = await Promise.all([
    // Az összes jegy a kosár tartalmával
    prisma.appointment.findMany({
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
    }),
    getCategoryNames(),
  ]);

  return (
    <>
      <PageHeader title="Diszpécser pult" description="Felmérési és munkavégzési igények kezelése" />
      <DashboardClient tickets={allTickets} categoryNames={categoryNames} />
    </>
  );
}
