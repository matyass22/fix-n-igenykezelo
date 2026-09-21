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
  const continuationPages = layoutWarrantyRows(data?.items ?? [], rows).pages.length;

  return (
    <PrintScreen
      title={title}
      description={description}
      actions={actions}
      controls={controls}
      guidance={
        <>
          Kétoldalasan nyomtasd (hosszú él mentén), <span className="font-semibold text-ink">két példányban</span>. A jegy{' '}
          <span className="font-semibold text-ink">három oldal</span>, tehát példányonként két lapra kerül: az 1. oldal a jegy, a
          2–3. oldal a jótállási tájékoztató és a bejelentések nyilvántartása. A munka átadásakor töltsétek ki a felhasznált
          anyagokat, a díjat és a teljesítés napját, írjátok alá, üssetek rá bélyegzőt, és egy példányt adjatok át az ügyfélnek.
          A másik marad nálatok.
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
      <WarrantyCard data={data} rows={rows} />
    </PrintScreen>
  );
}
