import Form from 'next/form';
import { buttonClasses } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/Field';
import { CONTINUATION_ROWS, MAX_BLANK_ROWS } from './SheetParts';

// Az üres lap tételsorainak száma. GET űrlap: a beállítás az URL-be kerül (?sorok=N),
// így egy linkkel megosztható és újratölthető
export function RowsForm({ action, rows, frontRows }: { action: string; rows: number; frontRows: number }) {
  return (
    <Form action={action} className="mb-4 rounded-lg border border-slate-200 bg-white p-4">
      <Field
        name="sorok"
        label="Tételsorok száma"
        hint={`Az előlapra ${frontRows} sor fér, a többi pótlapokra kerül, laponként ${CONTINUATION_ROWS} sor. Legfeljebb ${MAX_BLANK_ROWS} sor.`}
      >
        {(a11y) => (
          <div className="flex gap-3">
            {/* A key miatt az új érték a mezőben is megjelenik, ha a határ miatt módosult */}
            <Input {...a11y} key={rows} type="number" inputMode="numeric" min={frontRows} max={MAX_BLANK_ROWS} defaultValue={rows} className="max-w-28" />
            <button type="submit" className={buttonClasses({ variant: 'secondary' })}>
              Alkalmaz
            </button>
          </div>
        )}
      </Field>
    </Form>
  );
}
