import type { ReactNode } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { PrintButton } from './PrintButton';
import { layoutItemRows, WorkSheet, type WorkSheetData } from './WorkSheet';

// A munkalap képernyős nézete: fejléc a műveletekkel és nyomtatási útmutatóval, alatta a lapok A4-es előnézete.
// Nyomtatáskor csak a lapok maradnak
export function WorkSheetScreen({
  title,
  description,
  backLink,
  controls,
  data,
  rows,
}: {
  title: string;
  description: ReactNode;
  backLink?: ReactNode;
  controls?: ReactNode;
  data: WorkSheetData | null;
  rows?: number;
}) {
  const hasContinuation = layoutItemRows(data?.items ?? [], rows).continuation.length > 0;

  return (
    <>
      <div className="print:hidden">
        <PageHeader
          title={title}
          description={description}
          actions={
            <>
              {backLink}
              <PrintButton />
            </>
          }
        />
        {controls}
        <p className="mb-6 rounded-lg border border-slate-200 bg-white p-4 text-slate-700">
          Kétoldalasan nyomtasd (hosszú él mentén), <span className="font-semibold text-ink">két példányban</span>: mindkettőt
          aláírjátok, egyet az ügyfél kap. A hátoldalon van az elállási tájékoztató és a nyilatkozatminta, ezt is át kell adni.
          {hasContinuation && (
            <> A tételek nem férnek az előlapra, ezért <span className="font-semibold text-ink">pótlap</span> is készül: azt is
            írjátok alá.</>
          )}
        </p>
      </div>
      <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0 print:m-0 print:overflow-visible print:p-0">
        <WorkSheet data={data} rows={rows} />
      </div>
    </>
  );
}
