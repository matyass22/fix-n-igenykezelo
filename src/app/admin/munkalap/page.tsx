import type { Metadata } from 'next';
import Form from 'next/form';
import { requireAdmin } from '@/lib/dal';
import { buttonClasses } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/Field';
import { BLANK_ROWS, FRONT_ITEM_ROWS } from '@/components/worksheet/WorkSheet';
import { WorkSheetScreen } from '@/components/worksheet/WorkSheetScreen';

export const metadata: Metadata = {
  title: 'Üres munkalap',
};

// Hibás vagy hiányzó értéknél az alapértelmezett, tartományon kívülinél a legközelebbi határ
function parseRows(value: string | string[] | undefined) {
  const rows = Number.parseInt(typeof value === 'string' ? value : '', 10);
  if (!Number.isFinite(rows)) return FRONT_ITEM_ROWS;
  return Math.min(BLANK_ROWS.max, Math.max(BLANK_ROWS.min, rows));
}

// Kézzel kitölthető munkalap, pl. sürgős kiszálláshoz, amikor még nincs jegy.
// A tételsorok száma az URL-ben van (?sorok=N), így a beállítás egy linkkel megosztható és újratölthető
export default async function BlankWorkSheetPage({ searchParams }: PageProps<'/admin/munkalap'>) {
  await requireAdmin();
  const rows = parseRows((await searchParams).sorok);

  return (
    <WorkSheetScreen
      title="Üres munkalap"
      description="Kézzel kitölthető lap, ha a munkához nincs jegy (pl. sürgős kiszállás). Érdemes előre nyomtatni belőle."
      controls={
        <Form action="/admin/munkalap" className="mb-4 rounded-lg border border-slate-200 bg-white p-4">
          <Field
            name="sorok"
            label="Tételsorok száma"
            hint={`Az előlapra ${FRONT_ITEM_ROWS} sor fér, a többi pótlapra kerül. Legfeljebb ${BLANK_ROWS.max} sor.`}
          >
            {(a11y) => (
              <div className="flex gap-3">
                {/* A key miatt az új érték a mezőben is megjelenik, ha a határ miatt módosult */}
                <Input {...a11y} key={rows} type="number" inputMode="numeric" min={BLANK_ROWS.min} max={BLANK_ROWS.max} defaultValue={rows} className="max-w-28" />
                <button type="submit" className={buttonClasses({ variant: 'secondary' })}>
                  Alkalmaz
                </button>
              </div>
            )}
          </Field>
        </Form>
      }
      data={null}
      rows={rows}
    />
  );
}
