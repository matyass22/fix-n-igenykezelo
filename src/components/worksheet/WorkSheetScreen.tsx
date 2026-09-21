import type { ReactNode } from 'react';
import { PrintScreen } from './PrintScreen';
import { layoutWorkSheetRows, WorkSheet, type WorkSheetData } from './WorkSheet';

// A munkalap képernyős nézete a nyomtatási útmutatóval
export function WorkSheetScreen({
  title,
  description,
  actions,
  controls,
  data,
  rows,
}: {
  title: string;
  description: ReactNode;
  actions?: ReactNode;
  controls?: ReactNode;
  data: WorkSheetData | null;
  rows?: number;
}) {
  const continuationPages = layoutWorkSheetRows(data?.items ?? [], rows).pages.length;

  return (
    <PrintScreen
      title={title}
      description={description}
      actions={actions}
      controls={controls}
      guidance={
        <>
          Kétoldalasan nyomtasd (hosszú él mentén), <span className="font-semibold text-ink">két példányban</span>: mindkettőt
          aláírjátok, egyet az ügyfél kap. A munkalap <span className="font-semibold text-ink">három oldal</span>, tehát
          példányonként két lapra kerül: az 1. oldal a szerződés, a 2–3. oldal a tájékoztató (elállási jog, kellékszavatosság,
          jótállás, panasz) és a nyilatkozatminta. A tájékoztatót is át kell adni az ügyfélnek.
          {continuationPages > 0 && (
            <> A tételek nem férnek az előlapra, ezért{' '}
            <span className="font-semibold text-ink">
              {continuationPages > 1 ? `${continuationPages} pótlap` : 'pótlap'}
            </span>{' '}
            is készül: {continuationPages > 1 ? 'azokat' : 'azt'} is írjátok alá.</>
          )}
        </>
      }
    >
      <WorkSheet data={data} rows={rows} />
    </PrintScreen>
  );
}
