import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { requireAdmin } from '@/lib/dal';
import { buttonClasses } from '@/components/ui/button';
import { PrintScreen } from '@/components/worksheet/PrintScreen';
import { RowsForm } from '@/components/worksheet/RowsForm';
import { parseRows } from '@/components/worksheet/SheetParts';

export const metadata: Metadata = {
  title: 'Üres munkalap',
};

// Kézzel kitölthető munkalap, pl. sürgős kiszálláshoz, amikor még nincs jegy.
// A tételsorok száma az URL-ben van (?sorok=N), így a beállítás egy linkkel megosztható és újratölthető
export default async function BlankWorkSheetPage({ searchParams }: PageProps<'/admin/munkalap'>) {
  await requireAdmin();
  const rows = parseRows((await searchParams).sorok);

  return (
    <PrintScreen
      kind="munkalap"
      title="Üres munkalap"
      description="Kézzel kitölthető lap, ha a munkához nincs jegy (pl. sürgős kiszállás). Érdemes előre nyomtatni belőle."
      actions={
        <Link href="/admin/jotallas" className={buttonClasses({ variant: 'secondary' })}>
          <ShieldCheck size={18} aria-hidden="true" />
          Üres jótállási jegy
        </Link>
      }
      controls={<RowsForm action="/admin/munkalap" rows={rows} />}
      data={null}
      rows={rows}
    />
  );
}
