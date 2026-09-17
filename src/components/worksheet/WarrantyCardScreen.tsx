import type { ReactNode } from 'react';
import { PrintScreen } from './PrintScreen';
import { layoutWarrantyRows, WarrantyCard, type WarrantyCardData } from './WarrantyCard';

// A jótállási jegy képernyős nézete a nyomtatási útmutatóval
export function WarrantyCardScreen({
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
  data: WarrantyCardData | null;
  rows?: number;
}) {
  const hasContinuation = layoutWarrantyRows(data?.items ?? [], rows).continuation.length > 0;

  return (
    <PrintScreen
      title={title}
      description={description}
      actions={actions}
      controls={controls}
      guidance={
        <>
          Kétoldalasan nyomtasd (hosszú él mentén), <span className="font-semibold text-ink">két példányban</span>. A munka átadásakor
          töltsétek ki a felhasznált anyagokat, a díjat és a teljesítés napját, írjátok alá, üssetek rá bélyegzőt, és egy példányt
          adjatok át az ügyfélnek. A másik marad nálatok.
          {hasContinuation && (
            <> A tételek nem férnek az előlapra, ezért <span className="font-semibold text-ink">pótlap</span> is készül: azt is
            írjátok alá.</>
          )}
        </>
      }
    >
      <WarrantyCard data={data} rows={rows} />
    </PrintScreen>
  );
}
