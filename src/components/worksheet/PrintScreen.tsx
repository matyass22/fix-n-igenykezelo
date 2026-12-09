import type { ReactNode } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { PrintButton } from './PrintButton';
import { layoutItemRows, type SheetData } from './SheetParts';
import { WarrantyCard } from './WarrantyCard';
import { WorkSheet } from './WorkSheet';

const strong = (text: string) => <span className="font-semibold text-ink">{text}</span>;

// A nyomtatványok és a nyomtatási útmutatójuk
const SHEETS = {
  munkalap: {
    Sheet: WorkSheet,
    guidance: (
      <>
        Kétoldalasan nyomtasd (hosszú él mentén), {strong('két példányban')}: mindkettőt aláírjátok, egyet az ügyfél kap. A
        munkalap {strong('három oldal')}, tehát példányonként két lapra kerül: az 1. oldal a szerződés, a 2–3. oldal a
        tájékoztató (elállási jog, kellékszavatosság, jótállás, panasz) és a nyilatkozatminta. A tájékoztatót is át kell adni az
        ügyfélnek.
      </>
    ),
  },
  jotallas: {
    Sheet: WarrantyCard,
    guidance: (
      <>
        Kétoldalasan nyomtasd (hosszú él mentén), {strong('két példányban')}. A jegy {strong('három oldal')}, tehát
        példányonként két lapra kerül: az 1. oldal a jegy, a 2–3. oldal a jótállási tájékoztató és a bejelentések
        nyilvántartása. A munka átadásakor töltsétek ki a felhasznált anyagokat, a díjat és a teljesítés napját, írjátok alá,
        üssetek rá bélyegzőt, és egy példányt adjatok át az ügyfélnek. A másik marad nálatok.
      </>
    ),
  },
};

// Nyomtatható lapok képernyős nézete: fejléc a műveletekkel és nyomtatási útmutatóval, alatta a lapok A4-es előnézete.
// Nyomtatáskor csak a lapok maradnak
export function PrintScreen({
  kind,
  title,
  description,
  actions,
  controls,
  data,
  rows,
}: {
  kind: keyof typeof SHEETS;
  title: string;
  description: ReactNode;
  actions?: ReactNode;
  controls?: ReactNode;
  data: SheetData | null;
  rows?: number;
}) {
  const { Sheet, guidance } = SHEETS[kind];
  const continuationPages = layoutItemRows(data?.items ?? [], rows).pages.length;

  return (
    <>
      <div className="print:hidden">
        <PageHeader
          title={title}
          description={description}
          actions={
            <>
              {actions}
              <PrintButton />
            </>
          }
        />
        {controls}
        <p className="mb-6 rounded-lg border border-slate-200 bg-white p-4 text-slate-700">
          {guidance}
          {continuationPages > 0 && (
            <>
              {' '}A tételek nem férnek az előlapra, ezért{' '}
              {strong(continuationPages > 1 ? `${continuationPages} pótlap` : 'pótlap')} is készül:{' '}
              {continuationPages > 1 ? 'azokat' : 'azt'} is írjátok alá.
            </>
          )}
        </p>
      </div>
      <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0 print:m-0 print:overflow-visible print:p-0">
        <Sheet data={data} rows={rows} />
      </div>
    </>
  );
}
