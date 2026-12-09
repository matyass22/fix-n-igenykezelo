import type { ReactNode } from 'react';
import { COMPANY } from '@/lib/company';
import { formatPrice } from '@/lib/constants';
import { Wordmark } from '@/components/ui/Wordmark';

// A nyomtatható lapok (munkalap, jótállási jegy) közös építőelemei. Egy lap egy A4-es oldal

type SheetItem = { id: string; name: string; quantity: number; unit: string; unitPrice: number };
// Egy tételsor: kitöltött tétel vagy üres, kézzel kitölthető sor
export type ItemRow = SheetItem | null;

// A jegy adatai a nyomtatványon. Jegy nélkül (null) üres, kézzel kitölthető lap készül
export type SheetData = {
  number: string;
  customer: { name: string; phone: string; email: string | null; address: string };
  items: SheetItem[];
};

// Nyomtatáskor a @page margója 0 (globals.css), ezért a lapszélt itt a belső térköz adja. A box-decoration-clone
// miatt a térköz akkor is megmarad, ha egy nagyon hosszú táblázat a következő oldalra folyik át
export function Sheet({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[297mm] w-[210mm] flex-col bg-white p-[12mm] text-[9pt] leading-snug text-slate-900 shadow-card [page:munkalap] print:min-h-0 print:w-auto print:px-[12mm] print:py-[10mm] print:shadow-none print:box-decoration-clone print:break-after-page print:last:break-after-auto">
      {children}
    </div>
  );
}

// A tájékoztató oldalak címe. Az előlapoknak nem ez, hanem a SheetHeader jár
export function SheetTitle({ children }: { children: ReactNode }) {
  return <p className="font-heading text-[16pt] font-extrabold uppercase leading-none tracking-tight">{children}</p>;
}

export function SheetHeading({ children }: { children: ReactNode }) {
  return <h2 className="mb-1.5 border-b border-slate-400 pb-0.5 font-sans text-[10pt] font-bold uppercase tracking-wide text-slate-900">{children}</h2>;
}

// Címke és vonal; ha van érték, a vonalra írva jelenik meg
export function LineField({ label, value, className = '' }: { label: string; value?: string | null; className?: string }) {
  return (
    <p className={`flex items-end gap-2 ${className}`}>
      <span className="shrink-0 text-slate-700">{label}</span>
      <span className="min-h-[6mm] flex-1 border-b border-slate-400 pb-0.5 font-semibold">{value}</span>
    </p>
  );
}

export function CheckBox() {
  return <span className="mt-0.5 inline-block size-[3.5mm] shrink-0 border border-slate-800" aria-hidden="true" />;
}

export function SignatureLine({ label }: { label: string }) {
  return (
    <div className="flex-1 pt-[9mm] text-center">
      <div className="border-t border-slate-500 pt-1 text-slate-700">{label}</div>
    </div>
  );
}

export function Signatures() {
  return (
    <div className="flex gap-10">
      <SignatureLine label="Megrendelő aláírása" />
      <SignatureLine label="Vállalkozó aláírása" />
    </div>
  );
}

// Ennyi tételsor fér az előlapra. A munkalapon és a jótállási jegyen ugyanannyi, hogy a két nyomtatvány
// ugyanazokat a tételeket ugyanarra az oldalra tegye
export const FRONT_ROWS = 8;
// Az üres lapon beállítható tételsorok felső határa
export const MAX_BLANK_ROWS = 200;
// A jegy tételei után legalább ennyi üres sor marad a helyszíni kiegészítésnek
const MIN_EMPTY_ROWS = 2;
// Ennyi tételsor fér egy pótlapra a fejléc, a táblázat feje és az aláírások mellett
// (A4 297mm − 2×12mm térköz ≈ 273mm, ebből a fejléc, a rovatcím és az aláírások ≈ 56mm, egy sor 6.5mm)
export const CONTINUATION_ROWS = 30;

// A tételsorok elosztása: előbb az előlapra, a maradék annyi pótlapra, amennyi kell.
// rows: az üres lapon kért sorok száma; jegyből nyomtatva a tételek száma is növelheti
export function layoutItemRows(items: SheetItem[], rows = FRONT_ROWS) {
  const total = Math.max(rows, items.length + MIN_EMPTY_ROWS);
  const all: ItemRow[] = Array.from({ length: total }, (_, index) => items[index] ?? null);

  const rest = all.slice(FRONT_ROWS);
  const pages: ItemRow[][] = [];
  for (let start = 0; start < rest.length; start += CONTINUATION_ROWS) {
    pages.push(rest.slice(start, start + CONTINUATION_ROWS));
  }

  return { front: all.slice(0, FRONT_ROWS), pages };
}

// Az URL ?sorok=N értéke. Hibás vagy hiányzó értéknél az alapértelmezett, tartományon kívülinél a legközelebbi határ
export function parseRows(value: string | string[] | undefined) {
  const rows = Number.parseInt(typeof value === 'string' ? value : '', 10);
  if (!Number.isFinite(rows)) return FRONT_ROWS;
  return Math.min(MAX_BLANK_ROWS, Math.max(FRONT_ROWS, rows));
}

export const cell = 'border border-slate-400 px-1.5 py-1';

type ItemTotals = {
  extraLabel: string;
  totalLabel: string;
  total?: string;
  // Hány pótlapon folytatódnak a tételek
  continuationPages: number;
};

// A tételtáblázat. Az előlapon összesítő sorokkal, a pótlapon anélkül
export function ItemTable({ rows, keyPrefix, totals }: { rows: ItemRow[]; keyPrefix: string; totals?: ItemTotals }) {
  const pages = totals?.continuationPages ?? 0;

  return (
    <table className="w-full border-collapse">
      <thead>
        <tr className="bg-slate-100 text-left">
          <th className={cell}>Megnevezés</th>
          <th className={`${cell} w-[24mm] text-right`}>Mennyiség</th>
          <th className={`${cell} w-[26mm] text-right`}>Egységár</th>
          <th className={`${cell} w-[28mm] text-right`}>Összeg</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((item, index) =>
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
        )}
      </tbody>
      {totals && (
        <tfoot>
          <tr>
            <td className={`${cell} text-right`} colSpan={3}>{totals.extraLabel}</td>
            <td className={cell} />
          </tr>
          <tr className="font-bold">
            <td className={`${cell} text-right`} colSpan={3}>
              {pages > 0 && <span className="font-normal italic">A tételek a {pages > 1 ? 'pótlapokon' : 'pótlapon'} folytatódnak. </span>}
              {totals.totalLabel}{pages > 0 && ` (a ${pages > 1 ? 'pótlapokkal' : 'pótlappal'} együtt)`}
            </td>
            <td className={`${cell} text-right tabular-nums`}>{totals.total}</td>
          </tr>
        </tfoot>
      )}
    </table>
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

// Az előlap fejléce a vállalkozás azonosító adataival
export function CompanySheetHeader({ title, number }: { title: string; number?: string }) {
  const { name, legalName, taxNumber, registrationNumber, contact } = COMPANY;
  return (
    <SheetHeader title={title} subtitle={<>{name} · {legalName}</>} number={number}>
      <p className="mt-1 text-slate-700">{contact.address}</p>
      <p className="text-slate-700">
        Adószám: {taxNumber} · Nyilvántartási szám: {registrationNumber}
      </p>
      <p className="text-slate-700">
        {contact.phone} · {contact.email}
        {contact.website && <> · {contact.website}</>}
      </p>
    </SheetHeader>
  );
}

// Panaszkezelés és békéltető testület: a munkalap és a jótállási jegy tájékoztató oldalán is ez áll
export function ComplaintNotice() {
  const { legalName, contact, complaints } = COMPANY;
  const board = complaints.arbitrationBoard;

  return (
    <>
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
    </>
  );
}

// Pótlapok az előlapra nem férő tételsoroknak. Több pótlapnál a fejléc mutatja, hányadikról van szó,
// így az aláírt példányban is követhető a sorrend
export function ContinuationPages({
  pages,
  subtitle,
  heading,
  number,
}: {
  pages: ItemRow[][];
  subtitle: string;
  heading: string;
  number?: string;
}) {
  return pages.map((rows, index) => (
    <Sheet key={index}>
      <SheetHeader title={pages.length > 1 ? `Pótlap ${index + 1}/${pages.length}` : 'Pótlap'} subtitle={subtitle} number={number} />

      <section className="mt-3">
        <SheetHeading>{heading}</SheetHeading>
        {/* A kulcs a pótlap sorszámát is tartalmazza, különben az üres sorok kulcsa lapok között ütközne */}
        <ItemTable rows={rows} keyPrefix={`potlap-${index + 1}`} />
      </section>

      <section className="mt-auto pt-3 break-inside-avoid">
        <Signatures />
      </section>
    </Sheet>
  ));
}
