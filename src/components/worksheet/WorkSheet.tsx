import type { ReactNode } from 'react';
import { COMPANY } from '@/lib/company';
import { formatPrice } from '@/lib/constants';
import { Wordmark } from '@/components/ui/Wordmark';
import { WithdrawalExceptions, WithdrawalFormTemplate, WithdrawalNotice } from '@/components/legal/Withdrawal';

// Nyomtatható munkalap: egy A4-es lap két oldala. Az előlap a szerződés (munka, díj, nyilatkozatok, aláírások),
// a hátoldal az elállási tájékoztató, a szavatosság, a panaszkezelés és a nyilatkozatminta.
// Két példányban nyomtatjuk: az aláírt példány egyike az ügyfélé (üzleten kívül kötött szerződésnél kötelező).
// Jegy nélkül (data: null) üres, kézzel kitölthető lapot ad, pl. sürgős kiszálláshoz.
// Az előlapra FRONT_ITEM_ROWS tételsor fér; a többi pótlapra kerül (3. oldal), így az előlap és a hátoldal
// kétoldalas nyomtatásnál is egy lapon marad

export type WorkSheetData = {
  number: string;
  customer: { name: string; phone: string; email: string | null; address: string };
  items: { id: string; name: string; quantity: number; unit: string; unitPrice: number }[];
};

type WorkSheetItem = WorkSheetData['items'][number];
// Egy tételsor: kitöltött tétel vagy üres, kézzel kitölthető sor
type ItemRow = WorkSheetItem | null;

// Ennyi tételsor fér az előlapra
export const FRONT_ITEM_ROWS = 10;
// Az üres munkalapon beállítható tételsorok száma
export const BLANK_ROWS = { min: FRONT_ITEM_ROWS, max: 40 };
// A jegy tételei után legalább ennyi üres sor marad a helyszíni kiegészítésnek
const MIN_EMPTY_ROWS = 2;
const EXTRA_WORK_ROWS = 3;

// A tételsorok elosztása: előbb az előlapra, a maradék a pótlapra
export function layoutItemRows(items: WorkSheetItem[], rows = FRONT_ITEM_ROWS) {
  const total = Math.max(rows, items.length + MIN_EMPTY_ROWS);
  const all: ItemRow[] = Array.from({ length: total }, (_, index) => items[index] ?? null);
  return { front: all.slice(0, FRONT_ITEM_ROWS), continuation: all.slice(FRONT_ITEM_ROWS) };
}

function Sheet({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[297mm] w-[210mm] flex-col bg-white p-[12mm] text-[9pt] leading-snug text-slate-900 shadow-card [page:munkalap] print:min-h-0 print:w-auto print:p-0 print:shadow-none print:break-after-page print:last:break-after-auto">
      {children}
    </div>
  );
}

function SheetHeading({ children }: { children: ReactNode }) {
  return <h2 className="mb-1.5 border-b border-slate-400 pb-0.5 font-sans text-[10pt] font-bold uppercase tracking-wide text-slate-900">{children}</h2>;
}

// Címke és vonal; ha van érték, a vonalra írva jelenik meg
function LineField({ label, value, className = '' }: { label: string; value?: string | null; className?: string }) {
  return (
    <p className={`flex items-end gap-2 ${className}`}>
      <span className="shrink-0 text-slate-700">{label}</span>
      <span className="min-h-[6mm] flex-1 border-b border-slate-400 pb-0.5 font-semibold">{value}</span>
    </p>
  );
}

function CheckBox() {
  return <span className="mt-0.5 inline-block size-[3.5mm] shrink-0 border border-slate-800" aria-hidden="true" />;
}

function CheckStatement({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2">
      <CheckBox />
      <span>{children}</span>
    </p>
  );
}

function SignatureLine({ label }: { label: string }) {
  return (
    <div className="flex-1 pt-[9mm] text-center">
      <div className="border-t border-slate-500 pt-1 text-slate-700">{label}</div>
    </div>
  );
}

function Signatures() {
  return (
    <div className="flex gap-10">
      <SignatureLine label="Megrendelő aláírása" />
      <SignatureLine label="Vállalkozó aláírása" />
    </div>
  );
}

const cell = 'border border-slate-400 px-1.5 py-1';

function ItemTableHead() {
  return (
    <thead>
      <tr className="bg-slate-100 text-left">
        <th className={cell}>Megnevezés</th>
        <th className={`${cell} w-[24mm] text-right`}>Mennyiség</th>
        <th className={`${cell} w-[26mm] text-right`}>Egységár</th>
        <th className={`${cell} w-[28mm] text-right`}>Összeg</th>
      </tr>
    </thead>
  );
}

function ItemRows({ rows, keyPrefix }: { rows: ItemRow[]; keyPrefix: string }) {
  return rows.map((item, index) =>
    item ? (
      <tr key={item.id} className="break-inside-avoid">
        <td className={cell}>{item.name}</td>
        <td className={`${cell} text-right tabular-nums`}>{item.quantity} {item.unit}</td>
        <td className={`${cell} text-right tabular-nums`}>{formatPrice(item.unitPrice)}</td>
        <td className={`${cell} text-right tabular-nums`}>{formatPrice(item.unitPrice * item.quantity)}</td>
      </tr>
    ) : (
      <tr key={`${keyPrefix}-${index}`} className="h-[6.5mm] break-inside-avoid">
        <td className={cell} />
        <td className={cell} />
        <td className={cell} />
        <td className={cell} />
      </tr>
    ),
  );
}

// A logó mellett egy sorban az alcím (helytakarékosan), alatta a további sorok
function SheetHeader({ title, subtitle, number, children }: { title: string; subtitle: ReactNode; number?: string; children?: ReactNode }) {
  return (
    <header className="flex items-start justify-between gap-6 border-b-2 border-slate-800 pb-3">
      <div>
        <p className="flex items-baseline gap-3">
          <Wordmark size="sm" />
          <span className="font-semibold">{subtitle}</span>
        </p>
        {children}
      </div>
      <div className="w-[62mm] shrink-0 space-y-1">
        <p className="font-heading text-[20pt] font-extrabold uppercase leading-none tracking-tight">{title}</p>
        <LineField label="Száma:" value={number} />
        <LineField label="Kelt:" />
      </div>
    </header>
  );
}

function FrontPage({ data, rows, hasContinuation }: { data: WorkSheetData | null; rows: ItemRow[]; hasContinuation: boolean }) {
  const { name, legalName, taxNumber, registrationNumber, contact, pricing } = COMPANY;
  const items = data?.items ?? [];
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <Sheet>
      <SheetHeader title="Munkalap" subtitle={<>{name} · {legalName}</>} number={data?.number}>
        <p className="mt-1 text-slate-700">{contact.address}</p>
        <p className="text-slate-700">
          Adószám: {taxNumber} · Nyilvántartási szám: {registrationNumber}
        </p>
        <p className="text-slate-700">
          {contact.phone} · {contact.email}
          {contact.website && <> · {contact.website}</>}
        </p>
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
  const { legalName, contact, guarantee, legal, complaints } = COMPANY;
  const board = complaints.arbitrationBoard;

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
        <SheetHeading>Szavatosság és garancia</SheetHeading>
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
        <p>
          Panaszát jelezheti e-mailben ({complaints.email}), telefonon ({contact.phone}) vagy levélben ({legalName},{' '}
          {contact.address}). {complaints.responseTime}
        </p>
        {board.name && (
          <p>
            Ha nem elégedett a válaszunkkal, a lakóhelye vagy a vállalkozás székhelye szerinti békéltető testülethez fordulhat,
            amelynek eljárása ingyenes: {[board.name, board.address, board.email, board.phone, board.web].filter(Boolean).join(', ')}.
          </p>
        )}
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

// Pótlap az előlapra nem férő tételsoroknak. Nagyon sok sornál a táblázat a következő oldalon folytatódik
function ContinuationPage({ number, rows }: { number?: string; rows: ItemRow[] }) {
  return (
    <Sheet>
      <SheetHeader title="Pótlap" subtitle="A munkalap része, azzal együtt érvényes." number={number} />

      <section className="mt-3">
        <SheetHeading>Elvégzendő munka (folytatás)</SheetHeading>
        <table className="w-full border-collapse">
          <ItemTableHead />
          <tbody>
            <ItemRows rows={rows} keyPrefix="potlap" />
          </tbody>
        </table>
      </section>

      <section className="mt-auto pt-3 break-inside-avoid">
        <Signatures />
      </section>
    </Sheet>
  );
}

// rows: az üres munkalapon kért tételsorok száma. Jegyből nyomtatva a tételek száma is növelheti
export function WorkSheet({ data, rows }: { data: WorkSheetData | null; rows?: number }) {
  const layout = layoutItemRows(data?.items ?? [], rows);
  const hasContinuation = layout.continuation.length > 0;

  return (
    <div className="space-y-8 print:space-y-0">
      <FrontPage data={data} rows={layout.front} hasContinuation={hasContinuation} />
      <BackPage />
      {hasContinuation && <ContinuationPage number={data?.number} rows={layout.continuation} />}
    </div>
  );
}
