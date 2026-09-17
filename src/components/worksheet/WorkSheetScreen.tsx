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
  const hasContinuation = layoutWorkSheetRows(data?.items ?? [], rows).continuation.length > 0;

  return (
    <PrintScreen
      title={title}
      description={description}
      actions={actions}
      controls={controls}
      guidance={
        <>
          Kétoldalasan nyomtasd (hosszú él mentén), <span className="font-semibold text-ink">két példányban</span>: mindkettőt
          aláírjátok, egyet az ügyfél kap. A hátoldalon van az elállási tájékoztató és a nyilatkozatminta, ezt is át kell adni.
          {hasContinuation && (
            <> A tételek nem férnek az előlapra, ezért <span className="font-semibold text-ink">pótlap</span> is készül: azt is
            írjátok alá.</>
          )}
        </>
      }
    >
      <WorkSheet data={data} rows={rows} />
    </PrintScreen>
  );
}
