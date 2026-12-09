import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { requireAdmin } from '@/lib/dal';
import { buttonClasses } from '@/components/ui/button';
import { PrintScreen } from '@/components/worksheet/PrintScreen';
import { getTicketSheet } from '@/components/worksheet/ticketSheet';

export const metadata: Metadata = {
  title: 'Jótállási jegy',
};

// A jegy mentett adataival előre kitöltött jótállási jegy
export default async function TicketWarrantyCardPage({ params }: PageProps<'/admin/jegyek/[id]/jotallas'>) {
  await requireAdmin();
  const { id } = await params;
  const { guestName, data } = await getTicketSheet(id);

  return (
    <PrintScreen
      kind="jotallas"
      title="Jótállási jegy"
      description={<>{guestName} · a jegy mentett adataival. Ha módosítottad a jegyet, előbb mentsd el.</>}
      actions={
        <Link href={`/admin/jegyek/${id}`} className={buttonClasses({ variant: 'secondary' })}>
          <ArrowLeft size={18} aria-hidden="true" />
          Vissza a jegyhez
        </Link>
      }
      data={data}
    />
  );
}
