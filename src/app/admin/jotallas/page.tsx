import type { Metadata } from 'next';
import Link from 'next/link';
import { FileText } from 'lucide-react';
import { requireAdmin } from '@/lib/dal';
import { buttonClasses } from '@/components/ui/button';
import { RowsForm } from '@/components/worksheet/RowsForm';
import { parseRows } from '@/components/worksheet/SheetParts';
import { WARRANTY_FRONT_ROWS } from '@/components/worksheet/WarrantyCard';
import { WarrantyCardScreen } from '@/components/worksheet/WarrantyCardScreen';

export const metadata: Metadata = {
  title: 'Üres jótállási jegy',
};

// Kézzel kitölthető jótállási jegy, ha a munkához nincs jegy.
// A tételsorok száma az URL-ben van (?sorok=N), mint az üres munkalapon
export default async function BlankWarrantyCardPage({ searchParams }: PageProps<'/admin/jotallas'>) {
  await requireAdmin();
  const rows = parseRows((await searchParams).sorok, WARRANTY_FRONT_ROWS);

  return (
    <WarrantyCardScreen
      title="Üres jótállási jegy"
      description="Kézzel kitölthető jótállási jegy, ha a munkához nincs jegy. Érdemes előre nyomtatni belőle."
      actions={
        <Link href="/admin/munkalap" className={buttonClasses({ variant: 'secondary' })}>
          <FileText size={18} aria-hidden="true" />
          Üres munkalap
        </Link>
      }
      controls={<RowsForm action="/admin/jotallas" rows={rows} frontRows={WARRANTY_FRONT_ROWS} />}
      data={null}
      rows={rows}
    />
  );
}
