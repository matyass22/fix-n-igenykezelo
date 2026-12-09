import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { getCategoryNames } from '@/lib/categories';
import { PageHeader } from '@/components/ui/PageHeader';
import CatalogListClient from './CatalogListClient';
import { NewServiceForm } from './NewServiceForm';

export const metadata: Metadata = {
  title: 'Árlista',
};

export default async function CatalogPage() {
  await requireAdmin();

  const [services, categoryNames] = await Promise.all([
    prisma.serviceCatalog.findMany({
      where: { isArchived: false },
      orderBy: { name: 'asc' },
    }),
    getCategoryNames(),
  ]);

  return (
    <>
      <PageHeader
        title="Árlista"
        description="Ezekből a munkákból válogatnak az ügyfelek az árkalkulátorban. A rejtett tételek csak a jegyszerkesztőben választhatók."
      />

      {/* grid-cols-1 (minmax(0,1fr)) kell mobilon is: auto oszlopnál a görgethető szűrősor kitágítaná az egész oszlopot */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <aside aria-label="Új tétel felvétele">
          <NewServiceForm categoryNames={categoryNames} />
        </aside>
        <div>
          <CatalogListClient services={services} categoryNames={categoryNames} />
        </div>
      </div>
    </>
  );
}
