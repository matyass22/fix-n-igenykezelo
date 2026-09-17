import type { ReactNode } from 'react';
import { COMPANY } from '@/lib/company';
import { formatPrice } from '@/lib/constants';
import { Wordmark } from '@/components/ui/Wordmark';

// A nyomtatható lapok (munkalap, jótállási jegy) közös építőelemei. Egy lap egy A4-es oldal

export type SheetItem = { id: string; name: string; quantity: number; unit: string; unitPrice: number };
// Egy tételsor: kitöltött tétel vagy üres, kézzel kitölthető sor
export type ItemRow = SheetItem | null;

// Nyomtatáskor a @page margója 0 (globals.css), ezért a lapszélt itt a belső térköz adja. A box-decoration-clone
// miatt a térköz akkor is megmarad, ha egy nagyon hosszú táblázat a következő oldalra folyik át
export function Sheet({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[297mm] w-[210mm] flex-col bg-white p-[12mm] text-[9pt] leading-snug text-slate-900 shadow-card [page:munkalap] print:min-h-0 print:w-auto print:px-[12mm] print:py-[10mm] print:shadow-none print:box-decoration-clone print:break-after-page print:last:break-after-auto">
      {children}
    </div>
  );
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

// Az üres lapon beállítható tételsorok felső határa
export const MAX_BLANK_ROWS = 40;
// A jegy tételei után legalább ennyi üres sor marad a helyszíni kiegészítésnek
const MIN_EMPTY_ROWS = 2;

// A tételsorok elosztása: előbb az előlapra (frontRows sor fér rá), a maradék a pótlapra.
// rows: az üres lapon kért sorok száma; jegyből nyomtatva a tételek száma is növelheti
export function layoutItemRows(items: SheetItem[], frontRows: number, rows = frontRows) {
  const total = Math.max(rows, items.length + MIN_EMPTY_ROWS);
  const all: ItemRow[] = Array.from({ length: total }, (_, index) => items[index] ?? null);
  return { front: all.slice(0, frontRows), continuation: all.slice(frontRows) };
}

// Az URL ?sorok=N értéke. Hibás vagy hiányzó értéknél az alapértelmezett, tartományon kívülinél a legközelebbi határ
export function parseRows(value: string | string[] | undefined, min: number) {
  const rows = Number.parseInt(typeof value === 'string' ? value : '', 10);
  if (!Number.isFinite(rows)) return min;
  return Math.min(MAX_BLANK_ROWS, Math.max(min, rows));
}

export const cell = 'border border-slate-400 px-1.5 py-1';

export function ItemTableHead() {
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

export function ItemRows({ rows, keyPrefix }: { rows: ItemRow[]; keyPrefix: string }) {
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
export function SheetHeader({ title, subtitle, number, children }: { title: string; subtitle: ReactNode; number?: string; children?: ReactNode }) {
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

// A vállalkozás azonosító adatai a lap fejlécében
export function CompanyLines() {
  const { taxNumber, registrationNumber, contact } = COMPANY;
  return (
    <>
      <p className="mt-1 text-slate-700">{contact.address}</p>
      <p className="text-slate-700">
        Adószám: {taxNumber} · Nyilvántartási szám: {registrationNumber}
      </p>
      <p className="text-slate-700">
        {contact.phone} · {contact.email}
        {contact.website && <> · {contact.website}</>}
      </p>
    </>
  );
}

// Panaszkezelés és békéltető testület: a munkalap és a jótállási jegy hátoldalán is ez áll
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

// Pótlap az előlapra nem férő tételsoroknak. Nagyon sok sornál a táblázat a következő oldalon folytatódik
export function ContinuationPage({ subtitle, heading, number, rows }: { subtitle: string; heading: string; number?: string; rows: ItemRow[] }) {
  return (
    <Sheet>
      <SheetHeader title="Pótlap" subtitle={subtitle} number={number} />

      <section className="mt-3">
        <SheetHeading>{heading}</SheetHeading>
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
