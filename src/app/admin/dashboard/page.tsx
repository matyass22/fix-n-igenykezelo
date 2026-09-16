import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Inbox } from 'lucide-react';
import type { AppointmentStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { getCategoryNames } from '@/lib/categories';
import { PageHeader } from '@/components/ui/PageHeader';
import { DASHBOARD_TABS, dashboardHref, tabFromParam } from './tabs';
import { StatusTabs } from './StatusTabs';
import { TicketCard } from './TicketCard';
import { Pagination } from './Pagination';

export const metadata: Metadata = {
  title: 'Diszpécser pult',
};

const PAGE_SIZE = 20;
// Ennél nagyobb oldalszámmal nem terheljük az adatbázist
const MAX_PAGE = 10_000;

function parsePage(value: string | string[] | undefined) {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(page) && page >= 1 ? Math.min(page, MAX_PAGE) : 1;
}

export default async function AdminDashboard({ searchParams }: PageProps<'/admin/dashboard'>) {
  await requireAdmin();

  const params = await searchParams;
  const tab = tabFromParam(params.ful);
  const page = parsePage(params.oldal);

  // Csak az aktív fül egy oldalát kérjük le; a fülek darabszámát egyetlen groupBy adja
  const [statusCounts, tickets, categoryNames] = await Promise.all([
    prisma.appointment.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.appointment.findMany({
      where: { status: tab.status },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        items: { include: { serviceCatalog: true } },
        // Az „Előzmények (n)” linkhez elég a naplóbejegyzések száma
        _count: { select: { logs: true } },
      },
    }),
    getCategoryNames(),
  ]);

  const counts = Object.fromEntries(DASHBOARD_TABS.map((item) => [item.status, 0])) as Record<AppointmentStatus, number>;
  for (const row of statusCounts) counts[row.status] = row._count._all;

  const total = counts[tab.status];
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  // Nem létező oldal (pl. az utolsó oldal utolsó jegyének áthelyezése után): az utolsó létező oldalra lépünk
  if (page > pageCount) redirect(dashboardHref(tab.status, pageCount));

  return (
    <>
      <PageHeader title="Diszpécser pult" description="Beérkezett igények és munkák státusz szerint" />
      <StatusTabs activeKey={tab.key} counts={counts} />

      <section aria-labelledby="ful-cim">
        <h2 id="ful-cim" className="sr-only">
          {tab.label}
        </h2>

        {tickets.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-600">
              <Inbox size={24} aria-hidden="true" />
            </span>
            <p className="text-lg font-semibold text-ink">{tab.emptyTitle}</p>
            <p className="mt-1 max-w-md text-slate-600">{tab.emptyText}</p>
          </div>
        ) : (
          <ul className="space-y-4">
            {tickets.map((ticket) => (
              <li key={ticket.id}>
                <TicketCard ticket={ticket} categoryNames={categoryNames} />
              </li>
            ))}
          </ul>
        )}

        <Pagination status={tab.status} page={page} pageCount={pageCount} total={total} pageSize={PAGE_SIZE} />
      </section>
    </>
  );
}
