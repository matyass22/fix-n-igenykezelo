import type { ReactNode } from 'react';
import { COMPANY } from '@/lib/company';
import { formatPrice } from '@/lib/constants';
import { WithdrawalExceptions, WithdrawalFormTemplate, WithdrawalNotice } from '@/components/legal/Withdrawal';
import {
  CheckBox,
  ComplaintNotice,
  ContinuationPage,
  CompanyLines,
  ItemRows,
  ItemTableHead,
  LineField,
  Sheet,
  SheetHeader,
  SheetHeading,
  Signatures,
  cell,
  layoutItemRows,
  type ItemRow,
  type SheetItem,
} from './SheetParts';

// Nyomtatható munkalap: egy A4-es lap két oldala. Az előlap a szerződés (munka, díj, nyilatkozatok, aláírások),
// a hátoldal az elállási tájékoztató, a szavatosság, a panaszkezelés és a nyilatkozatminta.
// Két példányban nyomtatjuk: az aláírt példány egyike az ügyfélé (üzleten kívül kötött szerződésnél kötelező).
// Jegy nélkül (data: null) üres, kézzel kitölthető lapot ad, pl. sürgős kiszálláshoz.
// Az előlapra FRONT_ITEM_ROWS tételsor fér; a többi pótlapra kerül (3. oldal), így az előlap és a hátoldal
// kétoldalas nyomtatásnál is egy lapon marad

export type WorkSheetData = {
  number: string;
  customer: { name: string; phone: string; email: string | null; address: string };
  items: SheetItem[];
};

// Ennyi tételsor fér az előlapra
export const FRONT_ITEM_ROWS = 10;
const EXTRA_WORK_ROWS = 3;

export function layoutWorkSheetRows(items: SheetItem[], rows?: number) {
  return layoutItemRows(items, FRONT_ITEM_ROWS, rows);
}

function CheckStatement({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2">
      <CheckBox />
      <span>{children}</span>
    </p>
  );
}

function FrontPage({ data, rows, hasContinuation }: { data: WorkSheetData | null; rows: ItemRow[]; hasContinuation: boolean }) {
  const { name, legalName, contact, pricing } = COMPANY;
  const items = data?.items ?? [];
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <Sheet>
      <SheetHeader title="Munkalap" subtitle={<>{name} · {legalName}</>} number={data?.number}>
        <CompanyLines />
      </SheetHeader>

      <section className="mt-3">
        <SheetHeading>Megrendelő</SheetHeading>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
          <LineField label="Név:" value={data?.customer.name} />
          <LineField label="Telefon:" value={data?.customer.phone} />
          <LineField label="A munka helye:" value={data?.customer.address} />
          <LineField label="E-mail:" value={data?.customer.email} />
        </div>
      </section>

      <section className="mt-3">
        <SheetHeading>Elvégzendő munka</SheetHeading>
        <table className="w-full border-collapse">
          <ItemTableHead />
          <tbody>
            <ItemRows rows={rows} keyPrefix="elolap" />
          </tbody>
          <tfoot>
            <tr>
              <td className={`${cell} text-right`} colSpan={3}>Kiszállási díj</td>
              <td className={cell} />
            </tr>
            <tr className="font-bold">
              <td className={`${cell} text-right`} colSpan={3}>
                {hasContinuation && <span className="font-normal italic">A tételek a pótlapon folytatódnak. </span>}
                Becsült díj összesen{hasContinuation && ' (a pótlappal együtt)'}
              </td>
              {/* Tétel nélküli jegynél (hibabejelentés) az összeget a helyszínen írják be */}
              <td className={`${cell} text-right tabular-nums`}>{items.length > 0 && formatPrice(total)}</td>
            </tr>
          </tfoot>
        </table>
        <p className="mt-1 text-[8pt] text-slate-700">
          {[pricing.vatNote, pricing.materialNote, pricing.travelNote, pricing.surchargeNote].filter(Boolean).join(' ')}
        </p>
      </section>

      <section className="mt-2.5 grid grid-cols-[1fr_1fr_auto] items-end gap-x-5">
        <LineField label="Tervezett kezdés:" />
        <LineField label="Előleg (ha van):" />
        <p className="flex items-center gap-3">
          <span className="text-slate-700">Fizetés:</span>
          <span className="flex items-center gap-1"><CheckBox /> készpénz</span>
          <span className="flex items-center gap-1"><CheckBox /> átutalás</span>
        </p>
      </section>

      <section className="mt-3 space-y-1.5">
        <SheetHeading>A megrendelő nyilatkozatai (a megfelelő bejelölendő)</SheetHeading>
        <CheckStatement>
          <span className="font-semibold">Sürgős javítást vagy karbantartást kérek.</span> Tudomásul veszem, hogy a kifejezetten kért
          sürgős javításra elállási és felmondási jog nem illet meg.
        </CheckStatement>
        <CheckStatement>
          <span className="font-semibold">Kérem, hogy a munkát a 14 napos elállási határidőn belül kezdjék meg.</span> Tudomásul
          veszem, hogy ha ezután felmondom a szerződést, az addig elvégzett munka arányos díját meg kell fizetnem, és a munka teljes
          elvégzése után elállási és felmondási jogomat elveszítem.
        </CheckStatement>
      </section>

      <section className="mt-3">
        <SheetHeading>Többletmunka (csak a megrendelő aláírásával kezdhető meg)</SheetHeading>
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-100 text-left">
              <th className={cell}>A helyszínen felmerült további munka</th>
              <th className={`${cell} w-[28mm] text-right`}>Díja</th>
              <th className={`${cell} w-[40mm]`}>Megrendelő aláírása</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: EXTRA_WORK_ROWS }, (_, index) => (
              <tr key={index} className="h-[7mm]">
                <td className={cell} />
                <td className={cell} />
                <td className={cell} />
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Az aláírás nem válhat el a nyilatkozattól, ha a lap mégis megtörne */}
      <section className="mt-auto pt-3 break-inside-avoid">
        <p>
          Aláírásommal megrendelem a fenti munkát. A munkalap hátoldalán lévő elállási tájékoztatót és nyilatkozatmintát, valamint
          az aláírt munkalap egy példányát átvettem.
        </p>
        <p className="mt-1 text-[8pt] text-slate-700">
          Adatait a munka elvégzéséhez, a kapcsolattartáshoz és jogszabályi kötelezettségeink teljesítéséhez kezeljük. A vásárlási
          feltételek és az adatkezelési tájékoztató {contact.website ? <>a {contact.website} oldalon</> : 'a weboldalunkon'} olvasható.
        </p>
        <Signatures />
      </section>
    </Sheet>
  );
}

function BackPage() {
  const { guarantee, legal } = COMPANY;

  return (
    <Sheet>
      <p className="font-heading text-[16pt] font-extrabold uppercase leading-none tracking-tight">Tájékoztató a megrendelő részére</p>

      <section className="mt-3 space-y-1.5">
        <SheetHeading>Elállási és felmondási jog</SheetHeading>
        <WithdrawalNotice />
        <p className="font-semibold">Mikor nem illeti meg ez a jog:</p>
        <WithdrawalExceptions />
      </section>

      <section className="mt-3 space-y-1.5">
        <SheetHeading>Szavatosság és jótállás</SheetHeading>
        <p>
          Hibás teljesítés esetén fogyasztóként kellékszavatossági jog illeti meg: kérheti a hiba kijavítását, és ha ez nem
          lehetséges vagy aránytalan, árleszállítást vagy a díj visszatérítését. Ezt a teljesítéstől számított két éven belül
          érvényesítheti.
          {guarantee && <> {guarantee}.</>}
          {legal.warrantyDetails && <> {legal.warrantyDetails}</>}
        </p>
      </section>

      <section className="mt-3 space-y-1.5">
        <SheetHeading>Panasz</SheetHeading>
        <ComplaintNotice />
      </section>

      <section className="mt-auto pt-4">
        <p className="mb-2 flex items-center gap-2 text-[8pt] text-slate-600">
          <span className="flex-1 border-t border-dashed border-slate-500" aria-hidden="true" />
          itt levágható
          <span className="flex-1 border-t border-dashed border-slate-500" aria-hidden="true" />
        </p>
        <SheetHeading>Elállási/felmondási nyilatkozatminta</SheetHeading>
        <WithdrawalFormTemplate />
      </section>
    </Sheet>
  );
}

// rows: az üres munkalapon kért tételsorok száma. Jegyből nyomtatva a tételek száma is növelheti
export function WorkSheet({ data, rows }: { data: WorkSheetData | null; rows?: number }) {
  const layout = layoutWorkSheetRows(data?.items ?? [], rows);
  const hasContinuation = layout.continuation.length > 0;

  return (
    <div className="space-y-8 print:space-y-0">
      <FrontPage data={data} rows={layout.front} hasContinuation={hasContinuation} />
      <BackPage />
      {hasContinuation && <ContinuationPage subtitle="A munkalap része, azzal együtt érvényes." heading="Elvégzendő munka (folytatás)" number={data?.number} rows={layout.continuation} />}
    </div>
  );
}
