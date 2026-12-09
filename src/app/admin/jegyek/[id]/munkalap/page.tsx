import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { requireAdmin } from '@/lib/dal';
import { buttonClasses } from '@/components/ui/button';
import { PrintScreen } from '@/components/worksheet/PrintScreen';
import { getTicketSheet } from '@/components/worksheet/ticketSheet';

export const metadata: Metadata = {
  title: 'Munkalap',
};

// A jegy mentett adataival előre kitöltött munkalap
export default async function TicketWorkSheetPage({ params }: PageProps<'/admin/jegyek/[id]/munkalap'>) {
  await requireAdmin();
  const { id } = await params;
  const { guestName, data } = await getTicketSheet(id);

  return (
    <PrintScreen
      kind="munkalap"
      title="Munkalap"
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
